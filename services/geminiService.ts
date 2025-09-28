// FIX: Add Modality for image editing API.
import { GoogleGenAI, Type, Modality } from "@google/genai";

// FIX: Initialize GoogleGenAI with API_KEY from environment variables as per guidelines.
// Removed placeholder API key and warning.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });


const fileToGenerativePart = (base64: string, mimeType: string) => {
    return {
        inlineData: {
            data: base64.split(',')[1],
            mimeType
        },
    };
};

export const suggestPosesForImage = async (baseImage: { url: string, type: string }): Promise<string[]> => {
    try {
        const imagePart = fileToGenerativePart(baseImage.url, baseImage.type);
        const prompt = "Phân tích hình ảnh được cung cấp về một người trong một bối cảnh cụ thể. Dựa trên ngữ cảnh (môi trường, đồ nội thất, đồ vật, tâm trạng chung), hãy tạo ra một mảng gồm 8 gợi ý về các tư thế hoặc hành động khác biệt, tự nhiên và sáng tạo mà người đó có thể thực hiện tiếp theo. Các gợi ý này phải khác với tư thế hiện tại. Đầu ra phải là một mảng JSON chứa các chuỗi, trong đó mỗi chuỗi là một gợi ý ngắn gọn, mang tính mô tả. **QUAN TRỌNG: Tất cả các gợi ý PHẢI được viết bằng tiếng Việt.** Ví dụ: 'Dựa vào kệ sách, đọc một cuốn sách', 'Nhấm nháp cà phê trong khi trầm ngâm nhìn ra cửa sổ'.";

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                }
            }
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as string[];

    } catch (error) {
        console.error("Error suggesting poses:", error);
        // Return a default list on error to prevent UI crash
        return ["Cười nhẹ nhìn máy ảnh", "Nhìn ra xa cửa sổ", "Cầm một ly nước", "Đứng khoanh tay"];
    }
};


export const generatePhotosetExpansion = async (
    baseImages: Array<{ url: string, type: string }>,
    combination: { angle: string, pose: string }
): Promise<string> => {
    try {
        const imageParts = baseImages.map(img => fileToGenerativePart(img.url, img.type));
        
        const prompt = `Bạn là một AI đạo diễn hình ảnh chuyên nghiệp, cực kỳ tỉ mỉ và chính xác. Nhiệm vụ của bạn là mở rộng một bộ ảnh concept, đảm bảo tính liên tục tuyệt đối giữa các bức ảnh. Hãy coi như bạn đang trong cùng một buổi chụp và chỉ thay đổi góc máy.

**NGUỒN DỮ LIỆU ĐẦU VÀO:**
- **Ảnh ĐẦU TIÊN (Ảnh Base):** Đây là "sự thật tuyệt đối". Mọi yếu tố trong ảnh này phải được sao chép một cách hoàn hảo.
- **Các ảnh tiếp theo (nếu có):** Chỉ sử dụng các ảnh này để củng cố và khóa nhận dạng khuôn mặt 100% từ nhiều góc độ.

---
**CÁC QUY TẮC BẮT BUỘC (KHÔNG THƯƠNG LƯỢNG):**
Từ ảnh base, hãy phân tích và khóa các yếu tố sau đây. Bất kỳ sự sai lệch nào cũng sẽ bị coi là thất bại.

1.  **KHÓA CHỦ THỂ TUYỆT ĐỐI:** Đây là quy tắc quan trọng nhất.
    -   **Khuôn mặt & Nhận dạng:** Phải là cùng một người, giống hệt 100%. Sử dụng tất cả các ảnh tham chiếu để đảm bảo điều này.
    -   **Cơ thể & Vóc dáng:** Giữ nguyên vóc dáng và tỷ lệ cơ thể.
    -   **Trang phục:** Giữ nguyên bộ quần áo (kiểu dáng, màu sắc, chất liệu). KHÔNG thay đổi trang phục.

2.  **KHÓA MÔI TRƯỜNG TUYỆT ĐỐI:** Môi trường phải được sao chép y hệt.
    -   **Bối cảnh:** Tường, cửa sổ, sàn nhà, đồ trang trí trên tường phải giống hệt.
    -   **Đạo cụ chính:** Bàn, ghế, kệ sách, cây cối, đèn đóm PHẢI giữ nguyên vị trí và hình dạng.
    -   **Đạo cụ tương tác:** Các vật thể nhỏ trên bàn (ly cà phê, sách, kính) có thể được **sắp xếp lại một cách hợp lý** để phù hợp với tư thế mới, nhưng chúng KHÔNG ĐƯỢỢC BỊ XÓA BỎ hoặc thay thế. Bối cảnh phải rõ ràng là cùng một căn phòng.

3.  **KHÓA PHONG CÁCH HÌNH ẢNH TUYỆT ĐỐI:**
    -   **Ánh sáng:** Sao chép chính xác sơ đồ chiếu sáng. Hướng, chất lượng (gắt hay mềm), và màu sắc của ánh sáng phải nhất quán.
    -   **Phân loại màu (Color Grade):** Tái tạo chính xác cân bằng trắng, độ bão hòa, độ tương phản và bảng màu tổng thể. Ảnh mới phải trông như được chỉnh sửa bởi cùng một người.
    -   **Đặc tính ống kính:** Duy trì các đặc tính về nhiễu hạt (grain), họa tiết (vignetting) và kiểu bokeh từ ảnh gốc.

---
**NHIỆM VỤ CỦA BẠN:**
Nhiệm vụ **DUY NHẤT** của bạn là "di chuyển máy ảnh" và "hướng dẫn chủ thể" tạo dáng mới, trong khi giữ MỌI THỨ KHÁC không đổi.

Hãy tạo ra một bức ảnh mới, chân thực, tuân thủ tất cả các quy tắc KHÓA đã nêu ở trên.

- **THAY ĐỔI MÁY ẢNH THÀNH:** ${combination.angle}
- **THAY ĐỔI TƯ THẾ THÀNH:** ${combination.pose}

Hãy tưởng tượng bạn đang ở trong cùng một buổi chụp, chỉ di chuyển đến một vị trí khác và yêu cầu người mẫu thay đổi tư thế. Mọi thứ khác trong phòng đều không thay đổi. Đảm bảo bóng đổ và tương tác vật lý là chính xác cho tư thế mới.
`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [...imageParts, { text: prompt }],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                const mimeType = part.inlineData.mimeType;
                return `data:${mimeType};base64,${base64ImageBytes}`;
            }
        }

        throw new Error("Không thể tạo ảnh mở rộng.");

    } catch (error) {
        console.error("Error generating photoset expansion:", error);
        throw new Error("Không thể tạo ảnh mở rộng. Vui lòng thử lại.");
    }
};

// FIX: Add enhancePrompt function to expand user prompts using Gemini.
export const enhancePrompt = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Please enhance the following user prompt for an AI image generator. Make it more descriptive, evocative, and detailed, incorporating specific details about lighting, composition, mood, and artistic style. The output should be a single, refined paragraph. User prompt: "${prompt}"`,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error enhancing prompt:", error);
        throw new Error("Không thể mở rộng prompt. Vui lòng thử lại.");
    }
};

// FIX: Add generateStyleImage function to create an image from a prompt.
export const generateStyleImage = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '4:3',
            },
        });

        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
    } catch (error) {
        console.error("Error generating style image:", error);
        throw new Error("Không thể tạo ảnh style. Vui lòng thử lại.");
    }
};

// FIX: Add extractStyleFromImage to analyze an image and return style metadata.
export const extractStyleFromImage = async (base64Url: string, mimeType: string) => {
    try {
        const imagePart = fileToGenerativePart(base64Url, mimeType);
        const prompt = "Analyze the provided image and extract its stylistic elements. Describe the overall mood, lighting style, depth of field (DOF), prominent textures, composition, and a representative color palette of exactly 5 hex codes. Your output MUST be a valid JSON object. Do not include any markdown formatting like ```json.";

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        palette: {
                            type: Type.ARRAY,
                            description: 'An array of 5 hex color codes that represent the main color palette.',
                            items: { type: Type.STRING }
                        },
                        lighting: {
                            type: Type.STRING,
                            description: 'A brief description of the lighting style (e.g., "Soft window light", "Harsh direct sunlight", "Dramatic rim lighting").'
                        },
                        mood: {
                            type: Type.STRING,
                            description: 'The overall mood or feeling of the image (e.g., "Serene and peaceful", "Energetic and vibrant", "Dark and moody").'
                        },
                        dof: {
                            type: Type.STRING,
                            description: 'Depth of field description (e.g., "Shallow DOF with blurry background", "Deep focus, everything sharp").'
                        },
                        texture: {
                            type: Type.STRING,
                            description: 'Description of dominant textures (e.g., "Smooth skin, rough wood", "Glossy metal, soft fabric").'
                        },
                        composition: {
                            type: Type.STRING,
                            description: 'A brief description of the composition (e.g., "Centered subject, rule of thirds", "Symmetrical, leading lines").'
                        }
                    },
                    required: ["palette", "lighting", "mood", "dof", "texture", "composition"]
                }
            }
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText); // The return type will match StyleSummary implicitly
    } catch (error) {
        console.error("Error extracting style from image:", error);
        throw new Error("Không thể phân tích style ảnh. Vui lòng thử lại.");
    }
};


// FIX: Add resynthesizeImage to combine a subject with a new style.
export const resynthesizeImage = async (
    subjectUrl: string,
    subjectType: string,
    styleSummary: { palette: string[]; lighting: string; mood: string; dof: string; texture: string; composition: string; },
    locks: { face: boolean; body: boolean; clothing: boolean; objects: boolean; }
): Promise<string> => {
    try {
        const subjectPart = fileToGenerativePart(subjectUrl, subjectType);

        let lockInstructions = "The subject's face must be 100% identical to the source image.";
        if (locks.body) lockInstructions += " The subject's body shape and pose must be preserved exactly.";
        if (locks.clothing) lockInstructions += " The subject's clothing (style, color, and fit) must remain identical.";
        if (locks.objects) lockInstructions += " Any objects held by or interacting with the subject must be preserved.";

        const prompt = `
            You are a master digital artist. Your task is to resynthesize an image.
            You will be given a source image of a person. You must extract this person, including their specific features, pose, and clothing as specified, and place them seamlessly into a new scene.
            
            **SOURCE:**
            - The provided image contains the subject to be used.

            **NEW SCENE STYLE (Based on analysis):**
            - **Mood & Lighting:** Create a scene with a "${styleSummary.mood}" mood, illuminated by "${styleSummary.lighting}".
            - **Color Palette:** The scene's color palette should be dominated by these colors: ${styleSummary.palette.join(', ')}.
            - **Composition & Details:** The scene should feature "${styleSummary.composition}" composition, with textures described as "${styleSummary.texture}" and a depth of field of "${styleSummary.dof}".

            **STRICT RULES (NON-NEGOTIABLE):**
            1.  **Subject Preservation:** ${lockInstructions}
            2.  **Seamless Integration:** The subject must be integrated into the new background perfectly. Pay close attention to lighting, shadows, color grading, and reflections to ensure the final image is photorealistic and cohesive.
            3.  **Output:** Generate only the final, synthesized image. Do not add any text or explanation.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [subjectPart, { text: prompt }],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                const mimeType = part.inlineData.mimeType;
                return `data:${mimeType};base64,${base64ImageBytes}`;
            }
        }

        throw new Error("Không thể tạo ảnh tái tạo.");
    } catch (error) {
        console.error("Error resynthesizing image:", error);
        throw new Error("Lỗi khi tái tạo ảnh. Vui lòng thử lại.");
    }
};

// FIX: Add generatePhotoshoot for creating new scenes with consistent faces.
export const generatePhotoshoot = async (
    selfies: Array<{ url: string; type: string }>,
    prompt: string,
    locks: { face: boolean; body: boolean; clothing: boolean; hair: boolean; },
    aspectRatio: string
): Promise<string> => {
    try {
        const imageParts = selfies.map(img => fileToGenerativePart(img.url, img.type));

        let lockInstructions = "The most critical rule is to maintain 100% face identity consistency with the reference selfies.";
        if (locks.body) lockInstructions += " The body shape and pose from the primary selfie should be strongly referenced.";
        if (locks.clothing) lockInstructions += " The clothing from the primary selfie should be kept.";
        if (locks.hair) lockInstructions += " The hairstyle from the primary selfie should be kept.";
        
        // Note: The 'gemini-2.5-flash-image-preview' model does not directly support an aspectRatio config.
        // We include it in the text prompt to guide the model's composition.
        const fullPrompt = `
            You are a world-class AI photographer. Your task is to conduct a virtual photoshoot.
            
            **REFERENCE IMAGES:**
            - You are provided with multiple selfies of a person. Use these images to create a 100% accurate and consistent facial identity for the person in the final photograph. This is the most important rule.

            **PHOTOSHOOT BRIEF:**
            - **Scene & Pose:** ${prompt}
            - **Aspect Ratio:** The final image should have an aspect ratio of ${aspectRatio}.

            **STRICT LOCKS:**
            - ${lockInstructions}

            **INSTRUCTIONS:**
            1.  Analyze all reference selfies to perfectly understand the person's facial features from multiple angles.
            2.  Create a new, photorealistic image based on the "PHOTOSHOOT BRIEF".
            3.  Ensure the person in the new photo is IDENTICAL to the person in the selfies.
            4.  Adhere strictly to the "STRICT LOCKS".
            5.  The final output should be only the generated image, nothing else.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [...imageParts, { text: fullPrompt }],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                const mimeType = part.inlineData.mimeType;
                return `data:${mimeType};base64,${base64ImageBytes}`;
            }
        }

        throw new Error("Không thể tạo ảnh từ buổi chụp ảo.");
    } catch (error) {
        console.error("Error in virtual photoshoot:", error);
        throw new Error("Không thể tạo ảnh. Vui lòng thử lại.");
    }
};


// FIX: Add gradeImage for applying color grading based on a prompt.
export const gradeImage = async (
    imageUrl: string,
    imageType: string,
    prompt: string
): Promise<string> => {
    try {
        const imagePart = fileToGenerativePart(imageUrl, imageType);
        const fullPrompt = `
            You are a professional colorist. Your task is to apply a specific color grade to the provided image.
            Do not change the content, composition, or subject of the image in any way. Only manipulate the colors, contrast, and lighting to match the requested style.
            
            **Color Grading Style:** ${prompt}

            Apply this style to the image and return only the color-graded result.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [imagePart, { text: fullPrompt }],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                const mimeType = part.inlineData.mimeType;
                return `data:${mimeType};base64,${base64ImageBytes}`;
            }
        }

        throw new Error("Không thể chỉnh màu ảnh.");
    } catch (error) {
        console.error("Error grading image:", error);
        throw new Error("Lỗi khi chỉnh màu. Vui lòng thử lại.");
    }
};