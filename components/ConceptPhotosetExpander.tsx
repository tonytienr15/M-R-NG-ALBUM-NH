

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Dropzone } from './Dropzone';
import { useToast } from '../hooks/useToast';
import { CheckIcon, SpinnerIcon, WandIcon, DownloadIcon, RefreshIcon } from './Icons';
import { generatePhotosetExpansion, suggestPosesForImage } from '../services/geminiService';
import { PhotosetExpanderState } from '../types';

type ImageFile = { file: File, url: string };
type GeneratedImage = { url: string; angleId: string; poseId: string; };

const CAMERA_PRESETS = [
  { id: 'A1', label: 'Cận mặt 85mm f/1.4 (xóa phông mờ mịt)' },
  { id: 'A2', label: 'Chân dung ngang ngực 50mm f/1.8 (tự nhiên)' },
  { id: 'A3', label: 'Trung cảnh (nửa người) 35mm f/2.8 (lấy môi trường)' },
  { id: 'A4', label: 'Toàn thân 24mm f/4 (không gian rộng)' },
  { id: 'A5', label: 'Góc thấp hướng lên 35mm (tạo cảm giác quyền lực)' },
  { id: 'A6', label: 'Góc cao hướng xuống 50mm (nhìn bao quát)' },
  { id: 'A7', label: 'Chụp qua vai 85mm (cảm giác thân mật)' },
  { id: 'A8', label: 'Góc nghiêng Dutch 35mm (sáng tạo, kịch tính)' },
];

const GENERAL_POSE_PRESETS = [
    { id: 'GP1', label: 'Đứng tựa tường, khoanh tay' }, { id: 'GP2', label: 'Ngồi trên ghế, chân vắt chéo' },
    { id: 'GP3', label: 'Đi bộ về phía máy ảnh' }, { id: 'GP4', label: 'Nhìn xa xăm qua vai' },
    { id: 'GP5', label: 'Cười tươi với máy ảnh' }, { id: 'GP6', label: 'Sử dụng điện thoại' },
    { id: 'GP7', label: 'Đọc một cuốn sách' }, { id: 'GP8', label: 'Cầm một ly nước/cà phê' },
    { id: 'GP9', label: 'Chỉnh lại cổ áo/cà vạt' }, { id: 'GP10', label: 'Tay đút túi quần, nhìn thẳng' },
    { id: 'GP11', label: 'Ngồi trên bậc thang' }, { id: 'GP12', label: 'Dựa vào lan can' },
];

const ConceptPhotosetExpander: React.FC = () => {
    const [state, setState] = useState<PhotosetExpanderState>(PhotosetExpanderState.IDLE);
    const [baseImage, setBaseImage] = useState<ImageFile | null>(null);
    const [faceImages, setFaceImages] = useState<ImageFile[]>([]);
    const [selectedAngles, setSelectedAngles] = useState<string[]>([]);
    const [selectedPoses, setSelectedPoses] = useState<string[]>([]);
    const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
    const [suggestedPoses, setSuggestedPoses] = useState<string[]>([]);
    
    const [isLoading, setIsLoading] = useState(false);
    const [isSuggestingPoses, setIsSuggestingPoses] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [isRegenerating, setIsRegenerating] = useState<Record<string, boolean>>({});
    
    const { showToast, ToastContainer } = useToast();

    const allPoses = useMemo(() => {
        const suggested = suggestedPoses.map((p, i) => ({ id: `S${i}`, label: p, isSuggestion: true }));
        // FIX: Add the `isSuggestion` property to general poses to ensure a consistent object shape
        // across all items in the `allPoses` array. This resolves a TypeScript error where the property
        // was missing on some elements during destructuring in the render method.
        const generalWithFlag = GENERAL_POSE_PRESETS.map(p => ({ ...p, isSuggestion: false }));
        return [...suggested, ...generalWithFlag];
    }, [suggestedPoses]);

    const getPoseSuggestions = useCallback(async () => {
        if (!baseImage) return;

        setIsSuggestingPoses(true);
        try {
            const poses = await suggestPosesForImage({ url: baseImage.url, type: baseImage.file.type });
            setSuggestedPoses(poses);
            showToast("AI đã gợi ý một số dáng mới!", "info");
        } catch (error) {
            showToast("Không thể gợi ý dáng, vui lòng chọn từ danh sách có sẵn.", "error");
        } finally {
            setIsSuggestingPoses(false);
        }
    }, [baseImage, showToast]);

    useEffect(() => {
        if (baseImage) {
            getPoseSuggestions();
        } else {
            setSuggestedPoses([]);
            setSelectedAngles([]);
            setSelectedPoses([]);
        }
    }, [baseImage, getPoseSuggestions]);


    const handleFileRead = (file: File, callback: (result: ImageFile) => void) => {
        const reader = new FileReader();
        reader.onloadend = () => callback({ file, url: reader.result as string });
        reader.readAsDataURL(file);
    };

    const handleBaseImageDrop = useCallback((files: FileList) => {
        const file = files[0];
        if (file) {
            handleFileRead(file, (result) => {
                setBaseImage(result);
                setState(PhotosetExpanderState.SCENE_LOCKED);
                showToast("Đã tải ảnh base và khóa bối cảnh.", "success");
            });
        }
    }, [showToast]);

    const handleFaceImageDrop = useCallback((files: FileList) => {
        if (faceImages.length >= 3) {
            showToast("Chỉ có thể thêm tối đa 3 ảnh chân dung.", "warning");
            return;
        }
        const file = files[0];
        if (file) {
            handleFileRead(file, (result) => {
                setFaceImages(prev => [...prev, result]);
            });
        }
    }, [faceImages.length, showToast]);

    const removeFaceImage = (indexToRemove: number) => {
        setFaceImages(prev => prev.filter((_, index) => index !== indexToRemove));
    };

    const totalCombinations = useMemo(() => {
        if (selectedAngles.length === 0 || selectedPoses.length === 0) return 0;
        return selectedAngles.length * selectedPoses.length;
    }, [selectedAngles, selectedPoses]);

    const isPlanValid = useMemo(() => totalCombinations > 0 && totalCombinations <= 4, [totalCombinations]);

    const toggleSelection = (id: string, list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, limit: number) => {
        setList(prevList => prevList.includes(id) ? prevList.filter(item => item !== id) : (prevList.length < limit ? [...prevList, id] : (showToast(`Chỉ có thể chọn tối đa ${limit} mục.`, "warning"), prevList)));
    };

    const handleGenerate = async () => {
        if (!isPlanValid || !baseImage) {
            showToast("Vui lòng chọn 1-2 góc chụp và 1-2 dáng để tạo (tối đa 4 ảnh).", "warning");
            return;
        }

        setIsLoading(true);
        setState(PhotosetExpanderState.GENERATING);
        setGeneratedImages([]);
        
        const allReferenceImages = [baseImage, ...faceImages];
        const combinations: { angle: string; pose: string; angleId: string; poseId: string; }[] = [];
        selectedAngles.forEach(angleId => {
            selectedPoses.forEach(poseId => {
                const poseObj = allPoses.find(p => p.id === poseId);
                if (poseObj) {
                    combinations.push({
                        angleId,
                        poseId,
                        angle: CAMERA_PRESETS.find(a => a.id === angleId)!.label, 
                        pose: poseObj.label,
                    });
                }
            });
        });

        const newImages: GeneratedImage[] = [];
        for (let i = 0; i < combinations.length; i++) {
            const combo = combinations[i];
            setLoadingMessage(`Đang tạo ảnh ${i + 1} / ${combinations.length}: ${combo.angle} - ${combo.pose}`);
            try {
                const imageUrl = await generatePhotosetExpansion(
                    allReferenceImages.map(img => ({ url: img.url, type: img.file.type })),
                    { angle: combo.angle, pose: combo.pose }
                );
                newImages.push({ url: imageUrl, angleId: combo.angleId, poseId: combo.poseId });
                setGeneratedImages([...newImages]); // Update state incrementally
            } catch (error) {
                showToast(`Lỗi khi tạo ảnh ${i + 1}: ${(error as Error).message}`, "error");
            }
        }

        setIsLoading(false);
        setState(PhotosetExpanderState.PREVIEW);
        if (newImages.length === combinations.length) {
             showToast(`Đã tạo xong bộ ảnh.`, "success");
        } else if (newImages.length > 0) {
            showToast(`Đã tạo xong ${newImages.length}/${combinations.length} ảnh.`, "warning");
        } else {
             showToast(`Không thể tạo ảnh nào.`, "error");
             setState(PhotosetExpanderState.SCENE_LOCKED);
        }
    };

    const handleExportImage = (imageUrl: string, angleId: string, poseId: string) => {
        if (!imageUrl) return;
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = `photoset_export_${angleId}_${poseId}_${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast("Đã bắt đầu tải ảnh.", "success");
    };

    const handleRegenerateImage = async (angleIdToRegen: string, poseIdToRegen: string) => {
        if (!baseImage) return;

        const key = `${angleIdToRegen}-${poseIdToRegen}`;
        setIsRegenerating(prev => ({ ...prev, [key]: true }));

        try {
            const allReferenceImages = [baseImage, ...faceImages];
            const angle = CAMERA_PRESETS.find(a => a.id === angleIdToRegen)?.label;
            const pose = allPoses.find(p => p.id === poseIdToRegen)?.label;
            
            if (!angle || !pose) {
                 throw new Error("Không tìm thấy thiết lập góc hoặc dáng.");
            }

            const newImageUrl = await generatePhotosetExpansion(
                allReferenceImages.map(img => ({ url: img.url, type: img.file.type })),
                { angle, pose }
            );

            setGeneratedImages(prev => prev.map(img => 
                (img.angleId === angleIdToRegen && img.poseId === poseIdToRegen) 
                ? { ...img, url: newImageUrl } 
                : img
            ));
            showToast("Đã tạo lại ảnh thành công!", "success");

        } catch (error) {
            showToast(`Lỗi khi tạo lại ảnh: ${(error as Error).message}`, "error");
        } finally {
            setIsRegenerating(prev => ({ ...prev, [key]: false }));
        }
    };
    
    return (
        <div className="max-w-screen-2xl mx-auto">
            <ToastContainer />
            {isLoading && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-50 text-center px-4">
                    <SpinnerIcon className="w-16 h-16 text-amber-400" />
                    <p className="mt-4 text-lg font-medium text-gray-200">{loadingMessage}</p>
                </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column: Planner */}
                <div className="flex flex-col gap-6 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
                    <section>
                        <h2 className="text-xl font-semibold text-amber-400 mb-3">1. Nguồn ảnh</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <h3 className="text-sm font-medium text-gray-300 mb-2">Ảnh Base (để khóa bối cảnh)</h3>
                                {baseImage ? (
                                    <img src={baseImage.url} alt="Base" className="w-full rounded-lg object-cover aspect-[4/5]" />
                                ) : (
                                    <Dropzone onFileDrop={handleBaseImageDrop} label="Kéo & thả ảnh base" inputId="base-image-dropzone" className="h-full aspect-[4/5]" />
                                )}
                            </div>
                             <div>
                                <h3 className="text-sm font-medium text-gray-300 mb-2">Ảnh chân dung (để khóa mặt)</h3>
                                <div className="grid grid-cols-2 gap-2">
                                    {faceImages.map((image, index) => (
                                        <div key={index} className="relative group aspect-square">
                                            <img src={image.url} alt={`Face ref ${index + 1}`} className="w-full h-full object-cover rounded-md" />
                                            <button onClick={() => removeFaceImage(index)} className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs">&#x2715;</button>
                                        </div>
                                    ))}
                                    {faceImages.length < 3 && <Dropzone onFileDrop={handleFaceImageDrop} label="+" inputId={`face-image-dropzone-${faceImages.length}`} className="h-full aspect-square" />}
                                </div>
                                <p className="text-xs text-gray-500 mt-2">Tùy chọn. Thêm 1-3 ảnh các góc mặt khác để AI học chính xác hơn.</p>
                            </div>
                        </div>
                        <div className="mt-4 space-y-2 text-sm opacity-80 border-t border-gray-700 pt-4">
                            <p className="flex items-center gap-2"><CheckIcon className="w-5 h-5 text-amber-400" /> Face Identity Lock 100%</p>
                            <p className="flex items-center gap-2"><CheckIcon className="w-5 h-5 text-amber-400" /> Body & Outfit Lock 100%</p>
                            <p className="flex items-center gap-2"><CheckIcon className="w-5 h-5 text-amber-400" /> Scene & Grade Lock</p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-amber-400 mb-3">2. Thiết lập máy ảnh & góc chụp (chọn 1–2)</h2>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {CAMERA_PRESETS.map(({ id, label }) => (
                                <button key={id} onClick={() => toggleSelection(id, selectedAngles, setSelectedAngles, 2)} className={`p-2 text-xs rounded-md text-center transition-colors h-full ${selectedAngles.includes(id) ? 'bg-amber-500 text-black font-bold' : 'bg-gray-700 hover:bg-gray-600'}`}>
                                    {label}
                                </button>
                            ))}
                        </div>
                    </section>

                    <section>
                         <div className="flex items-center justify-between mb-3">
                            <h2 className="text-xl font-semibold text-amber-400">3. Chọn dáng/hoạt động (chọn 1–2)</h2>
                            <button 
                                onClick={getPoseSuggestions} 
                                disabled={!baseImage || isSuggestingPoses}
                                className="flex items-center gap-2 text-sm text-amber-400 hover:text-amber-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {isSuggestingPoses ? <SpinnerIcon className="w-4 h-4" /> : <RefreshIcon className="w-4 h-4" />}
                                <span>Gợi ý thêm dáng</span>
                            </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {allPoses.map(({ id, label, isSuggestion }) => (
                                <button key={id} onClick={() => toggleSelection(id, selectedPoses, setSelectedPoses, 2)} className={`p-2 text-xs rounded-md text-center transition-colors h-full flex items-center justify-center gap-1.5 ${selectedPoses.includes(id) ? 'bg-amber-500 text-black font-bold' : (isSuggestion ? 'bg-indigo-800 hover:bg-indigo-700' : 'bg-gray-700 hover:bg-gray-600')}`}>
                                    {isSuggestion && <WandIcon className="w-3 h-3 flex-shrink-0" />}
                                    <span>{label}</span>
                                </button>
                            ))}
                        </div>
                    </section>
                    
                    <div className="mt-auto pt-4 border-t border-gray-800">
                        <div className="bg-gray-950/50 p-3 rounded-lg text-center mb-4">
                            <p className="font-bold text-lg">{totalCombinations} ảnh sẽ được tạo</p>
                            <p className="text-xs text-gray-400">Tối đa 4 ảnh mỗi lượt</p>
                        </div>
                        <button onClick={handleGenerate} disabled={!isPlanValid || isLoading || !baseImage} className="w-full text-lg bg-amber-500 text-black font-bold py-3 px-4 rounded-lg hover:bg-amber-400 disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-transform hover:scale-105">
                            Tạo bộ ảnh ({totalCombinations})
                        </button>
                    </div>
                </div>

                {/* Right Column: Preview */}
                <div className="flex flex-col gap-6 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
                    <h2 className="text-xl font-semibold text-amber-400">Contact Sheet</h2>
                    <div className="w-full bg-gray-900 rounded-lg flex items-center justify-center aspect-square">
                        {generatedImages.length > 0 || baseImage ? (
                            <div className="grid grid-cols-2 gap-2 p-2 w-full h-full">
                                {baseImage && <div className="relative group bg-black rounded-md">
                                     <img src={baseImage.url} alt="Base" className="w-full h-full object-cover rounded-md opacity-60" />
                                     <div className="absolute inset-0 flex items-center justify-center"><span className="px-2 py-1 bg-black/70 text-amber-400 text-xs font-bold rounded">Ảnh BASE</span></div>
                                 </div>
                                }
                                {generatedImages.map((image, index) => (
                                    <div key={`${image.angleId}-${image.poseId}-${index}`} className="relative group bg-black rounded-md">
                                       {isRegenerating[`${image.angleId}-${image.poseId}`] ? (
                                            <div className="w-full h-full flex items-center justify-center bg-gray-800 rounded-md">
                                                <SpinnerIcon className="w-10 h-10 text-amber-400" />
                                            </div>
                                        ) : (
                                            <>
                                                <img src={image.url} alt={`Generated ${index + 1}`} className="w-full h-full object-cover rounded-md" />
                                                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                                                    <button onClick={() => handleRegenerateImage(image.angleId, image.poseId)} title="Tạo lại" className="p-3 bg-white/20 rounded-full hover:bg-white/30 backdrop-blur-sm transition-transform active:scale-90">
                                                        <RefreshIcon className="w-6 h-6 text-white" />
                                                    </button>
                                                    <button onClick={() => handleExportImage(image.url, image.angleId, image.poseId)} title="Tải xuống" className="p-3 bg-white/20 rounded-full hover:bg-white/30 backdrop-blur-sm transition-transform active:scale-90">
                                                        <DownloadIcon className="w-6 h-6 text-white" />
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                             <p className="text-gray-500">Kết quả sẽ hiển thị ở đây</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConceptPhotosetExpander;