import React, { useState, useCallback } from 'react';
import { Dropzone } from './Dropzone';
import { useToast } from '../hooks/useToast';
import { SpinnerIcon, WandIcon, DownloadIcon, RefreshIcon } from './Icons';
import { gradeImage, enhancePrompt } from '../services/geminiService';
import { ListBox } from './ListBox';
import { PRESET_GROUPS } from '../data/colorGradingPresets';


type ImageFile = { file: File, url: string };
type GradingState = 'IDLE' | 'IMAGE_UPLOADED' | 'PROCESSING' | 'PREVIEW' | 'ERROR';

const defaultInitialStyle = PRESET_GROUPS[0].options[0];

const ColorGradingStudio: React.FC = () => {
    const [state, setState] = useState<GradingState>('IDLE');
    const [originalImage, setOriginalImage] = useState<ImageFile | null>(null);
    const [editedImage, setEditedImage] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>(defaultInitialStyle.prompt);
    const [selectedStyle, setSelectedStyle] = useState<string>(defaultInitialStyle.name);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');

    const { showToast, ToastContainer } = useToast();

    const handleImageDrop = useCallback((files: FileList) => {
        const file = files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setOriginalImage({ file, url: reader.result as string });
                setState('IMAGE_UPLOADED');
                setEditedImage(null); // Clear previous edit
                showToast("Đã tải ảnh lên thành công.", "success");
            };
            reader.readAsDataURL(file);
        }
    }, [showToast]);

    const handleEnhancePrompt = async () => {
        if (!prompt) return showToast("Vui lòng nhập yêu cầu.", "warning");
        setIsLoading(true);
        setLoadingMessage("Đang làm rõ yêu cầu...");
        try {
            const enhanced = await enhancePrompt(prompt);
            setPrompt(enhanced);
            setSelectedStyle('Tùy chỉnh'); // Set style to custom after enhancing
            showToast("Đã làm rõ yêu cầu.", "info");
        } catch (e) {
            showToast((e as Error).message, "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleGenerate = async () => {
        if (!originalImage) return showToast("Vui lòng tải ảnh lên trước.", "warning");
        if (!prompt) return showToast("Vui lòng nhập yêu cầu hoặc chọn một phong cách.", "warning");

        setIsLoading(true);
        setLoadingMessage("AI đang chỉnh màu, vui lòng chờ...");
        setState('PROCESSING');
        try {
            const resultUrl = await gradeImage(originalImage.url, originalImage.file.type, prompt);
            setEditedImage(resultUrl);
            setState('PREVIEW');
            showToast("Chỉnh màu thành công!", "success");
        } catch (e) {
            setState('ERROR');
            showToast((e as Error).message, "error");
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleStyleSelect = (option: { name: string; prompt: string }) => {
        setSelectedStyle(option.name);
        setPrompt(option.prompt);
    };
    
    const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setPrompt(e.target.value);
        setSelectedStyle('Tùy chỉnh');
    }

    const handleDownload = () => {
        if (!editedImage) return;
        const link = document.createElement('a');
        link.href = editedImage;
        link.download = `dinhkhactien_graded_${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast("Đã bắt đầu tải ảnh.", "success");
    };

    const handleReset = () => {
        setOriginalImage(null);
        setEditedImage(null);
        setPrompt(defaultInitialStyle.prompt);
        setSelectedStyle(defaultInitialStyle.name);
        setState('IDLE');
        const input = document.getElementById('color-grade-dropzone-input') as HTMLInputElement;
        if(input) input.value = '';
        showToast("Đã làm mới.", "info");
    };

    return (
        <div className="max-w-screen-2xl mx-auto">
            <ToastContainer />
            {isLoading && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-50">
                    <SpinnerIcon className="w-16 h-16 text-amber-400" />
                    <p className="mt-4 text-lg font-medium text-gray-200">{loadingMessage}</p>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Image Previews */}
                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Before Image */}
                    <div className="flex flex-col gap-2">
                        <h2 className="text-lg font-semibold text-center text-gray-400">Trước</h2>
                        <div className="aspect-[4/5] bg-gray-900/50 rounded-xl border border-gray-800 flex items-center justify-center p-2">
                            {originalImage ? (
                                <img src={originalImage.url} alt="Original" className="max-w-full max-h-full object-contain rounded-lg" />
                            ) : (
                                <Dropzone onFileDrop={handleImageDrop} label="Kéo & thả ảnh của bạn vào đây" inputId="color-grade-dropzone-input" className="h-full" />
                            )}
                        </div>
                    </div>

                    {/* After Image */}
                    <div className="flex flex-col gap-2">
                        <h2 className="text-lg font-semibold text-center text-gray-400">Sau</h2>
                        <div className="aspect-[4/5] bg-gray-900/50 rounded-xl border border-gray-800 flex items-center justify-center p-2">
                            {editedImage ? (
                                <img src={editedImage} alt="Edited" className="max-w-full max-h-full object-contain rounded-lg" />
                            ) : (
                                <div className="text-center text-gray-500 p-4">
                                    <p>Ảnh sau khi chỉnh sửa bằng AI sẽ xuất hiện ở đây.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Control Panel */}
                <div className="lg:col-span-4 p-6 bg-gray-900/50 rounded-xl border border-gray-800 flex flex-col">
                    <h2 className="text-2xl font-bold text-amber-400 mb-4">Bảng điều khiển</h2>
                    
                    <div className="space-y-4 flex-grow">
                        <div>
                            <label htmlFor="prompt-input" className="block text-sm font-medium text-gray-300 mb-2">Yêu cầu chỉnh sửa</label>
                            <div className="relative">
                                <textarea
                                    id="prompt-input"
                                    value={prompt}
                                    onChange={handlePromptChange}
                                    placeholder="VD: Tăng màu sắc rực rỡ, ấm áp, tương tự hoàng hôn..."
                                    rows={5}
                                    className="w-full bg-gray-950 border border-gray-700 rounded-md p-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all pr-12 text-sm"
                                />
                                <button onClick={handleEnhancePrompt} title="Tạo prompt sáng tạo" className="absolute top-2 right-2 p-2 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors">
                                    <WandIcon className="w-5 h-5 text-amber-400" />
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <hr className="flex-grow border-gray-700" />
                            <span className="text-gray-500 text-sm">Hoặc</span>
                            <hr className="flex-grow border-gray-700" />
                        </div>

                        <div>
                            <label htmlFor="style-select" className="block text-sm font-medium text-gray-300 mb-2">Chọn một phong cách có sẵn</label>
                            <ListBox 
                                groups={PRESET_GROUPS}
                                selectedValue={selectedStyle}
                                onSelect={handleStyleSelect}
                            />
                        </div>
                    </div>

                    <div className="mt-auto pt-6 flex flex-col gap-3">
                        <button
                            onClick={handleGenerate}
                            disabled={isLoading || state === 'IDLE'}
                            className="w-full text-lg bg-amber-500 text-black font-bold py-3 px-4 rounded-lg hover:bg-amber-400 disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-transform hover:scale-105"
                        >
                            Tạo ảnh
                        </button>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={handleDownload}
                                disabled={state !== 'PREVIEW'}
                                className="w-full flex items-center justify-center gap-2 bg-gray-700 text-white font-semibold py-2 px-4 rounded-md hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <DownloadIcon className="w-5 h-5" />
                                Tải xuống
                            </button>
                            <button
                                onClick={handleReset}
                                className="w-full flex items-center justify-center gap-2 bg-gray-700 text-white font-semibold py-2 px-4 rounded-md hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <RefreshIcon className="w-5 h-5" />
                                Làm mới
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ColorGradingStudio;
