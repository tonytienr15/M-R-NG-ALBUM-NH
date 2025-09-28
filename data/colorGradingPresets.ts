export const PRESET_GROUPS = [
    {
      group: 'Phong cách Nhật Bản',
      options: [
        { name: 'Wabi-sabi', prompt: 'Evoke a Wabi-sabi aesthetic with muted, earthy tones, high contrast, deep shadows, and a focus on texture. The mood should be melancholic, serene, and beautifully imperfect.' },
        { name: 'City Pop thập niên 80', prompt: 'Create a vibrant, nostalgic 80s City Pop look with pastel pinks, blues, and purples. Add a soft, dreamy glow and slight film grain, reminiscent of vintage anime.' },
        { name: 'Vườn Zen', prompt: 'Apply a calming, minimalist Zen Garden palette. Emphasize clean whites, soft grays, and natural greens. The lighting should be soft, diffused, and peaceful.' },
        { name: 'Phong cảnh Anime', prompt: 'Transform the image with the vibrant, saturated colors of a high-quality anime background. Deep blue skies, lush greens, and a magical, sparkling light quality.' },
        { name: 'Tokyo Neon Đêm', prompt: 'Infuse the image with the electric glow of a Tokyo night. Emphasize vibrant neon signs in cyan, magenta, and blue against deep, dark backgrounds with high contrast.' },
      ]
    },
    {
        group: 'Mùa Xuân',
        options: [
            { name: 'Hoa Anh Đào Nở Rộ', prompt: 'A bright, airy feel with soft pinks, clean whites, and a gentle, glowing light, capturing the essence of cherry blossoms in full bloom.' },
            { name: 'Chồi non Mơn mớn', prompt: 'Vibrant, fresh greens and sunny yellows with high saturation to represent new spring growth.' },
            { name: 'Cơn mưa rào đầu mùa', prompt: 'Cool tones, desaturated colors, and soft contrast to evoke the feeling of the first refreshing spring rain.' },
            { name: 'Bình minh trong trẻo', prompt: 'A soft pastel color palette of pinks, light blues, and gentle yellows with warm, delicate light.' },
            { name: 'Đồng cỏ hoa dại', prompt: 'A mix of vibrant flower colors (purples, yellows, reds) against a lush green field under a clear sky.' },
            { name: 'Lễ Phục Sinh', prompt: 'A cheerful, soft pastel palette with low contrast and bright, clean light.' },
            { name: 'Sương sớm ban mai', prompt: 'Muted tones, a soft focus effect, a slight cool temperature, and a touch of atmospheric haze.' },
            { name: 'Bầu trời tháng Tư', prompt: 'Enhance the sky to be a crisp, clear, and bright blue, with fluffy white clouds and high clarity.' },
        ]
    },
    {
        group: 'Mùa Hạ',
        options: [
            { name: 'Bãi biển Địa Trung Hải', prompt: 'Bright cyans and deep blues for the water, stark white highlights, and intense, direct sunlight.' },
            { name: 'Hoàng hôn nhiệt đới', prompt: 'Fiery oranges, deep reds, and rich purples in the sky, creating dramatic silhouettes.' },
            { name: 'Lễ hội mùa hè', prompt: 'Extremely vibrant, saturated colors with high energy, sharp focus, and a festive atmosphere.' },
            { name: 'Ngày hè oi ả', prompt: 'A bleached, slightly overexposed look with desaturated colors and harsh shadows to simulate intense summer heat.' },
            { name: 'Đêm hè đầy sao', prompt: 'Deep indigos and blacks for the night sky, with enhanced stars and a cool, tranquil tone.' },
            { name: 'Hồ bơi trong vắt', prompt: 'Clean, crisp cyan and blue tones with bright, sparkling reflections on the water surface.' },
            { name: 'Màu phim Kodak Gold', prompt: 'Emulate Kodak Gold film with warm tones, slight grain, and rich colors, perfect for sunny day photography.' },
            { name: 'Nắng vàng rực rỡ', prompt: 'An overwhelmingly bright and warm yellow light that bathes the entire scene in a golden glow.' },
        ]
    },
    {
        group: 'Mùa Thu',
        options: [
            { name: 'Rừng lá phong', prompt: 'Intense, fiery reds, deep oranges, and golden yellows. A warm, cinematic feel with high saturation in autumn colors.' },
            { name: 'Halloween huyền bí', prompt: 'A dark, moody, and high-contrast style with pops of orange and deep purple against crushed blacks.' },
            { name: 'Ngày Lễ Tạ Ơn', prompt: 'A cozy and warm palette of earthy tones, including rich browns, oranges, and deep reds.' },
            { name: 'Sương thu se lạnh', prompt: 'A cool, desaturated palette with a soft focus and a melancholic, quiet mood.' },
            { name: 'Ánh nắng chiều tà', prompt: 'Deep golden light that creates long, dramatic shadows and a strong sense of nostalgia.' },
            { name: 'Quán cà phê ấm cúng', prompt: 'Warm, inviting indoor lighting with rich brown, cream, and orange tones.' },
            { name: 'Trang trại bí ngô', prompt: 'Vibrant oranges of pumpkins against a rustic, earthy background under warm afternoon light.' },
            { name: 'Đêm lửa trại', prompt: 'A scene dominated by the warm, flickering light of a campfire, with deep, dark shadows and a cozy feel.' },
        ]
    },
    {
        group: 'Mùa Đông',
        options: [
            { name: 'Tuyết rơi đêm Giáng Sinh', prompt: 'Cozy, warm lights from windows contrasted against a cool, blue, and serene snowy landscape.' },
            { name: 'Bão tuyết mịt mù', prompt: 'A low-visibility, soft-focus look, with an almost monochrome palette of whites and soft greys.' },
            { name: 'Bình minh trên băng', prompt: 'Crisp, cold light with pink and orange hues reflecting off snow and ice for a serene, chilly morning.' },
            { name: 'Bắc Cực Quang', prompt: 'Vibrant greens and purples of the aurora borealis against a dark, starry winter sky.' },
            { name: 'Cabin gỗ ấm áp', prompt: 'Intensely warm interior light focusing on wood textures, contrasted with the cold blue tones seen through a window.' },
            { name: 'Phong cảnh băng giá', prompt: 'A high-key look with brilliant whites, cool blues and cyans, and sharp, crystalline details on ice.' },
            { name: 'Sôcôla nóng', prompt: 'Rich, deep brown and cream tones that evoke the feeling of a warm, comforting cup of hot chocolate.' },
            { name: 'Thành phố ngày đông', prompt: 'Desaturated colors, grey overcast skies, soft, even lighting, and sharp reflections on wet streets.' },
        ]
    },
    {
        group: 'Giả lập màu Film',
        options: [
            { name: 'Kodak Portra 400', prompt: 'Emulate the look of Kodak Portra 400 film. Warm, natural skin tones, fine grain, and slightly muted, soft colors with excellent dynamic range.' },
            { name: 'Fuji Velvia 50', prompt: 'Replicate the punchy, high-saturation look of Fuji Velvia 50. Incredibly vibrant reds, greens, and blues, with high contrast and sharpness. Ideal for landscapes.' },
            { name: 'Cinestill 800T', prompt: 'Create the unique cinematic look of Cinestill 800T. Tungsten-balanced with cool blue tones in the shadows and a characteristic red "halation" effect around bright light sources.' },
            { name: 'Agfa Vista 200', prompt: 'Mimic the warm, slightly reddish tones of Agfa Vista 200 film. Cheerful, poppy colors, especially in reds and greens, with a nostalgic, sunny feel.' },
            { name: 'Ilford HP5 Plus (Đen trắng)', prompt: 'Convert to a classic black and white image inspired by Ilford HP5 Plus. Rich blacks, detailed mid-tones, and a beautiful, pronounced grain structure.' },
        ]
    },
    {
        group: 'Phong cách Điện ảnh',
        options: [
            { name: 'Teal & Orange', prompt: 'Apply the popular Teal and Orange cinematic color grade. Push shadows and neutral tones towards teal/blue, and highlights/skin tones towards orange for a high-contrast, complementary look.' },
            { name: 'Phim Noir', prompt: 'Create a high-contrast, black and white Film Noir style. Deep, crushed blacks, dramatic shadows, and stark highlights to create a mysterious and moody atmosphere.' },
            { name: 'Màu Pastel Wes Anderson', prompt: 'Evoke the whimsical, symmetrical world of Wes Anderson with a desaturated, pastel color palette. Focus on symmetrical compositions with flat lighting.' },
            { name: 'Blade Runner Neon', prompt: 'A dark, gritty, futuristic look inspired by Blade Runner. A mix of vibrant neon lights (cyan, magenta) with deep, rainy, and atmospheric shadows.' },
            { name: 'Viễn tưởng (Sci-Fi)', prompt: 'A sleek, modern sci-fi look with cool blue and metallic tones. High clarity, sharp details, and often a subtle, sterile glow.' },
        ]
    },
     {
        group: 'Xu hướng hiện đại',
        options: [
            { name: 'Tối & Tâm trạng (Dark & Moody)', prompt: 'Create a dark and moody atmosphere. Desaturate colors, crush the blacks, add vignetting, and enhance texture for a dramatic, emotional feel.' },
            { name: 'Sáng & Thoáng (Bright & Airy)', prompt: 'Produce a bright, airy, and clean look. Overexpose slightly, lift the shadows, keep colors light and natural, and create a soft, dreamy feel.' },
            { name: 'Tông màu đất', prompt: 'Apply a warm, earthy color palette with muted greens, deep browns, terracotta, and soft beige tones for a natural, organic, and calming aesthetic.' },
            { name: 'Tương phản cao Đen & Trắng', prompt: 'A modern, high-contrast black and white conversion with deep blacks, bright whites, and very few mid-tones for a bold, graphic look.' },
            { name: 'Hoàn thiện mờ (Matte Finish)', prompt: 'Create a trendy matte look by lifting the black point (fading the blacks) and slightly desaturating the image for a soft, non-glossy, film-like appearance.' }
        ]
    },
    {
        group: 'Thời tiết & Thời gian',
        options: [
            { name: 'Giờ vàng (Golden Hour)', prompt: 'Bathe the image in the warm, soft, golden light of sunrise or sunset. Long, soft shadows and a glowing, magical atmosphere.' },
            { name: 'Giờ xanh (Blue Hour)', prompt: 'Evoke the tranquil, cool tones of the blue hour just after sunset. Deep blues, soft purples, and a serene, quiet mood.' },
            { name: 'Buổi sáng sương mù', prompt: 'Add a layer of soft, diffused light and muted colors to create a foggy, mysterious morning atmosphere.' },
            { name: 'Đêm mưa', prompt: 'Enhance reflections on wet surfaces, deepen the blacks, and add a cool, blue cast to create the feeling of a rainy night in the city.' },
            { name: 'Ngày u ám', prompt: 'Create a desaturated, soft-contrast look with cool tones, mimicking the diffused, even light of an overcast day.' }
        ]
    },
    {
        group: 'Nghệ thuật Trừu tượng',
        options: [
            { name: 'Hồng ngoại (Infrared)', prompt: 'Simulate the look of infrared photography. Foliage and greens turn white or pink, skies become dark and dramatic, and skin tones have a porcelain-like quality.' },
            { name: 'Tầm nhìn nhiệt', prompt: 'Apply a thermal vision effect, mapping temperatures to a vibrant spectrum of colors from blue (cold) to red and yellow (hot).' },
            { name: 'Âm bản (Negative)', prompt: 'Invert the colors and brightness of the image to create a striking and surreal negative effect.' },
            { name: 'Màu nước', prompt: 'Give the image a soft, blended, watercolor paint effect with soft edges and a textured paper feel.' },
            { name: 'Nhiễu (Glitch Art)', prompt: 'Introduce digital distortion, color shifts, and pixelation to create a modern, abstract glitch art effect.' }
        ]
    },
    {
        group: 'Thập niên & Hoài niệm',
        options: [
            { name: 'Technicolor thập niên 50', prompt: 'Recreate the hyper-saturated, vibrant look of classic 1950s Technicolor films. Rich reds, deep blues, and lush greens.' },
            { name: 'Polaroid thập niên 70', prompt: 'Emulate the look of a faded 70s Polaroid. Soft focus, warm yellow/brown cast, and lifted blacks.' },
            { name: 'VHS thập niên 90', prompt: 'Degrade the image to look like a 90s VHS tape. Add scan lines, color bleeding, low resolution, and a slight wobble.' },
            { name: 'Cyberpunk thập niên 2000', prompt: 'A Y2K cyberpunk aesthetic with a cool, greenish tint, high contrast, and a focus on metallic textures and digital elements.' },
            { name: 'Tông màu Sepia cổ điển', prompt: 'Apply a classic sepia tone for a warm, brown-tinted monochrome image, evoking a sense of history and nostalgia.' }
        ]
    },
    {
        group: 'Phong cách Nhiếp ảnh gia',
        options: [
            { name: 'Ansel Adams (Phong cảnh)', prompt: 'Create a black and white landscape in the style of Ansel Adams. Maximum dynamic range, deep blacks, sharp focus, and dramatic, epic scale.' },
            { name: 'Steve McCurry (Phóng sự)', prompt: 'Emulate Steve McCurry\'s style with rich, saturated colors, especially reds and greens, and a strong human element.' },
            { name: 'Annie Leibovitz (Chân dung)', prompt: 'A dramatic, painterly portrait style with muted colors, soft lighting, and a slightly desaturated, moody feel.' },
            { name: 'Hedi Slimane (Thời trang)', prompt: 'A high-contrast, grainy black and white fashion look. Sharp, edgy, and effortlessly cool.' },
            { name: 'Tim Walker (Kỳ ảo)', prompt: 'A dreamy, surreal, and fantastical style with pastel colors, soft focus, and a magical, storybook quality.' }
        ]
    },
    {
        group: 'Màu sắc Chuyên biệt',
        options: [
            { name: 'Đơn sắc (Monochromatic) - Đỏ', prompt: 'Convert the image to a monochromatic palette using only shades of red, from deep crimson to light pink.' },
            { name: 'Đơn sắc (Monochromatic) - Xanh', prompt: 'Convert the image to a monochromatic palette using only shades of blue, from deep navy to light sky blue.' },
            { name: 'Hiệu ứng Duotone', prompt: 'Apply a modern duotone effect using two contrasting colors, for example, magenta and yellow, for a graphic, bold look.' },
            { name: 'Tách màu (Color Splash)', prompt: 'Convert the image to black and white, but keep one specific color (e.g., red) vibrant and saturated.' },
            { name: 'Tăng cường màu Mùa Thu', prompt: 'Enhance the autumn colors, making reds, oranges, and yellows incredibly rich and vibrant.' }
        ]
    },
    {
        group: 'Thiên nhiên & Môi trường',
        options: [
            { name: 'Rừng sâu', prompt: 'Deep, moody greens and browns. Low light, high contrast, with shafts of light piercing through a canopy.' },
            { name: 'Sa mạc Nắng gắt', prompt: 'Harsh, bright light with warm, orange, and yellow tones. High contrast and a slightly bleached, overexposed feel.' },
            { name: 'Bắc cực Băng giá', prompt: 'A cold, blue and white palette. High key, bright whites, and a feeling of crisp, cold air.' },
            { name: 'Miền nhiệt đới', prompt: 'Vibrant, saturated greens, blues, and tropical colors. Bright, sunny, and full of life.' },
            { name: 'Miền Tây Hoang dã', prompt: 'A dusty, desaturated look with warm, brown tones, inspired by classic Western films. Add a subtle film grain.' }
        ]
    }
];
