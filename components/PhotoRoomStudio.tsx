import React, { useState, useCallback, useMemo } from 'react';
import { AppState, StyleSourceTab, LockOptions, StyleSummary } from '../types';
import { enhancePrompt, generateStyleImage, extractStyleFromImage, resynthesizeImage } from '../services/geminiService';
import { useToast } from '../hooks/useToast';
import { Dropzone } from './Dropzone';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { CheckIcon, SpinnerIcon, WandIcon } from './Icons';

const PRESET_CHIPS = ["#AutumnBarn", "#WeddingArch", "#BeachNoon", "#SunsetWindow", "#GardenPastel", "#StudioGray", "#Boho", "#MinimalWood"];

const PhotoRoomStudio: React.FC = () => {
    const [appState, setAppState] = useState<AppState>(AppState.IDLE);
    const [subjectImages, setSubjectImages] = useState<Array<{ file: File, url: string }>>([]);
    const [styleSourceTab, setStyleSourceTab] = useState<StyleSourceTab>(StyleSourceTab.UPLOAD);
    const [styleImage, setStyleImage] = useState<{ file: File, url: string } | null>(null);
    const [stylePrompt, setStylePrompt] = useState<string>('');
    const [generatedStyleImage, setGeneratedStyleImage] = useState<string | null>(null);
    const [finalImage, setFinalImage] = useState<string | null>(null);
    const [styleSummary, setStyleSummary] = useState<StyleSummary | null>(null);

    const [locks, setLocks] = useState<LockOptions>({ face: true, body: true, clothing: false, objects: true });
    
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>('');

    const { showToast, ToastContainer } = useToast();

    const isStyleSourceReady = useMemo(() => !!styleImage || !!generatedStyleImage, [styleImage, generatedStyleImage]);

    const handleFileRead = (file: File, callback: (result: { file: File, url: string }) => void) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            callback({ file, url: reader.result as string });
        };
        reader.readAsDataURL(file);
    };

    const handleSubjectDrop = useCallback((files: FileList) => {
        const fileArray = Array.from(files);
        let loadedCount = 0;
        fileArray.forEach(file => {
            handleFileRead(file, (result) => {
                setSubjectImages(prev => [...prev, result]);
                loadedCount++;
                if (loadedCount === fileArray.length) {
                    setAppState(AppState.SUBJECT_UPLOADED);
                    showToast(`Đã thêm ${fileArray.length} ảnh khách.`, "success");
                }
            });
        });
    }, [showToast]);

    const handleStyleImageDrop = useCallback((files: FileList) => {
        const file = files[0];
        if (file) {
            handleFileRead(file, (result) => {
                setStyleImage(result);
                setGeneratedStyleImage(null); // Clear prompt-generated image
                setAppState(AppState.STYLE_READY);
                showToast("Đã nhận nền tham chiếu.", "success");
            });
        }
    }, [showToast]);

    const handleEnhancePrompt = async () => {
        if (!stylePrompt) {
            showToast("Vui lòng nhập prompt.", "warning");
            return;
        }
        setIsLoading(true);
        setLoadingMessage("Mở rộng prompt...");
        try {
            const enhanced = await enhancePrompt(stylePrompt);
            setStylePrompt(enhanced);
            showToast("Prompt đã được mở rộng.", "info");
        } catch (error) {
            showToast((error as Error).message, "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleGenerateStyleImage = async () => {
        if (!stylePrompt) {
            showToast("Vui lòng nhập prompt.", "warning");
            return;
        }
        setIsLoading(true);
        setLoadingMessage("Đang tạo nền tham chiếu...");
        try {
            const imageUrl = await generateStyleImage(stylePrompt);
            setGeneratedStyleImage(imageUrl);
            setStyleImage(null); // Clear uploaded image
            setAppState(AppState.STYLE_READY);
            showToast("Đã tạo nền tham chiếu.", "success");
        } catch (error) {
            showToast("Không thể tạo nền tham chiếu.", "error");
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleReSynthesize = async () => {
        if (subjectImages.length === 0 || !isStyleSourceReady) {
            showToast("Vui lòng cung cấp ảnh chân dung và nguồn style.", "warning");
            return;
        }

        setIsLoading(true);
        setLoadingMessage("Đang trích xuất phong cách...");
        
        try {
            const primarySubject = subjectImages[0];
            let summary: StyleSummary;
            if (styleImage) {
                 summary = await extractStyleFromImage(styleImage.url, styleImage.file.type);
            } else if (generatedStyleImage) {
                 const response = await fetch(generatedStyleImage);
                 const blob = await response.blob();
                 const base64 = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                 });
                 summary = await extractStyleFromImage(base64, blob.type);
            } else {
                throw new Error("Không có nguồn style hợp lệ.");
            }
            setStyleSummary(summary);
            showToast("Đã trích xuất phong cách.", "success");
            
            setLoadingMessage("Đang tái tạo ảnh & cân sáng...");
            const finalImageUrl = await resynthesizeImage(primarySubject.url, primarySubject.file.type, summary, locks);
            setFinalImage(finalImageUrl);
            setAppState(AppState.PREVIEW);
            showToast("Đã tái tạo ảnh theo phong cách & cân sáng.", "success");

        } catch (error) {
            showToast((error as Error).message, "error");
            setAppState(AppState.ERROR);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleExportImage = () => {
        if (!finalImage) {
            showToast("Không có ảnh để xuất.", "error");
            return;
        }

        try {
            const link = document.createElement('a');
            link.href = finalImage;
            const mimeTypeMatch = finalImage.match(/data:image\/([^;]+);/);
            const extension = mimeTypeMatch ? mimeTypeMatch[1] : 'png';
            link.download = `photoroom_studio_export_${Date.now()}.${extension}`;
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showToast("Xuất ảnh 2K thành công.", "success");
        } catch (error) {
            console.error("Failed to export image:", error);
            showToast("Lỗi khi xuất ảnh.", "error");
        }
    };

    const renderLoadingOverlay = () => (
        isLoading && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-50">
                <SpinnerIcon className="w-16 h-16 text-blue-400" />
                <p className="mt-4 text-lg font-medium text-slate-200">{loadingMessage}</p>
            </div>
        )
    );

    return (
        <>
            <ToastContainer />
            {renderLoadingOverlay()}
            <header className="text-center mb-8">
                <h1 className="text-4xl font-bold text-white tracking-tight">PHOTOROOM STUDIO</h1>
                <p className="text-blue-400 mt-1">Giữ nguyên bạn — tái tạo cảnh theo phong cách nền.</p>
            </header>
            <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
                {/* Left Column */}
                <div className="flex flex-col gap-6 p-6 bg-slate-900 rounded-xl border border-slate-800">
                    {/* Section 1: Subject Image */}
                    <section>
                        <h2 className="text-xl font-semibold mb-3 text-white">1. Ảnh của bạn</h2>
                        <div className="space-y-4">
                            {subjectImages.length > 0 ? (
                                <div className="w-full aspect-[4/5] rounded-lg bg-black flex justify-center items-center">
                                    <img src={subjectImages[0].url} alt="Primary subject" className="max-w-full max-h-full object-contain rounded-md" />
                                </div>
                            ) : (
                                <Dropzone 
                                    onFileDrop={handleSubjectDrop} 
                                    label="Kéo & thả ảnh chân dung" 
                                    inputId="subject-dropzone"
                                    className="aspect-[4/5]"
                                />
                            )}
                        </div>

                         <div className="mt-4 space-y-3">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={locks.face} readOnly className="sr-only peer" />
                                <div className="w-5 h-5 flex items-center justify-center rounded bg-slate-700 peer-checked:bg-blue-600 text-white">
                                    <CheckIcon className="w-4 h-4" />
                                </div>
                                <span>Face Identity Lock 100% <span className="text-slate-400">(bắt buộc)</span></span>
                            </label>
                            <label key="body" className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={locks.body} onChange={() => setLocks(p => ({...p, body: !p.body}))} className="sr-only peer" />
                                <div className="w-5 h-5 flex items-center justify-center rounded bg-slate-700 peer-checked:bg-blue-600 text-white transition-colors">
                                    <CheckIcon className={`w-4 h-4 transition-opacity ${locks.body ? 'opacity-100' : 'opacity-0'}`} />
                                </div>
                                <span>Lock Dáng <span className="text-slate-400">(giữ nguyên tư thế)</span></span>
                            </label>
                            <label key="clothing" className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={locks.clothing} onChange={() => setLocks(p => ({...p, clothing: !p.clothing}))} className="sr-only peer" />
                                <div className="w-5 h-5 flex items-center justify-center rounded bg-slate-700 peer-checked:bg-blue-600 text-white transition-colors">
                                    <CheckIcon className={`w-4 h-4 transition-opacity ${locks.clothing ? 'opacity-100' : 'opacity-0'}`} />
                                </div>
                                <span>Lock Trang phục</span>
                            </label>
                             <label key="objects" className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={locks.objects} onChange={() => setLocks(p => ({...p, objects: !p.objects}))} className="sr-only peer" />
                                <div className="w-5 h-5 flex items-center justify-center rounded bg-slate-700 peer-checked:bg-blue-600 text-white transition-colors">
                                    <CheckIcon className={`w-4 h-4 transition-opacity ${locks.objects ? 'opacity-100' : 'opacity-0'}`} />
                                </div>
                                <span>Lock Vật thể <span className="text-slate-400">(giữ nguyên chủ thể)</span></span>
                            </label>
                        </div>
                    </section>
                    
                    {/* Section 2: Style Source */}
                    <section>
                         <h2 className="text-xl font-semibold mb-3 text-white">2. Nền tham chiếu (Style Source)</h2>
                         <div className="flex border-b border-slate-700 mb-4">
                            <button onClick={() => setStyleSourceTab(StyleSourceTab.UPLOAD)} className={`px-4 py-2 text-sm font-medium transition-colors ${styleSourceTab === StyleSourceTab.UPLOAD ? 'border-b-2 border-blue-500 text-white' : 'text-slate-400 hover:text-white'}`}>Upload Style Image</button>
                            <button onClick={() => setStyleSourceTab(StyleSourceTab.PROMPT)} className={`px-4 py-2 text-sm font-medium transition-colors ${styleSourceTab === StyleSourceTab.PROMPT ? 'border-b-2 border-blue-500 text-white' : 'text-slate-400 hover:text-white'}`}>Custom bằng Prompt</button>
                         </div>
                         {styleSourceTab === StyleSourceTab.UPLOAD ? (
                            <div>
                                {styleImage ? (
                                     <div className="w-full aspect-[4/3] rounded-lg bg-black flex justify-center items-center">
                                        <img src={styleImage.url} alt="Style Reference" className="max-w-full max-h-full object-contain rounded-md" />
                                     </div>
                                ) : (
                                    <Dropzone onFileDrop={handleStyleImageDrop} label="Kéo & thả ảnh nền tham chiếu" inputId="style-dropzone" className="aspect-[4/3]"/>
                                )}
                                <p className="text-xs text-slate-500 mt-2">Chỉ lấy style (màu, ánh sáng, chất liệu, bố cục) — không ghép trực tiếp.</p>
                            </div>
                         ) : (
                            <div className="space-y-3">
                                <div className="relative">
                                     <textarea value={stylePrompt} onChange={e => setStylePrompt(e.target.value)} placeholder="VD: decor mùa thu, gỗ nâu, đèn vàng ấm, bí ngô, lá phong, banner giấy." rows={4} className="w-full bg-slate-800 border border-slate-700 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all pr-12"></textarea>
                                     <button onClick={handleEnhancePrompt} title="Enhance Prompt" className="absolute top-2 right-2 p-2 bg-blue-600 rounded-md hover:bg-blue-500 transition-colors">
                                         <WandIcon className="w-5 h-5 text-white" />
                                     </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {PRESET_CHIPS.map(chip => (
                                        <button key={chip} onClick={() => setStylePrompt(p => `${p} ${chip.replace('#', '')}`)} className="px-2 py-1 bg-slate-700 text-xs rounded-full hover:bg-blue-600 transition-colors">{chip}</button>
                                    ))}
                                </div>
                                <button onClick={handleGenerateStyleImage} disabled={!stylePrompt} className="w-full bg-slate-700 text-white font-semibold py-2 px-4 rounded-md hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors">Tạo nền tham chiếu</button>
                                {generatedStyleImage && 
                                    <div className="w-full aspect-[4/3] mt-3 rounded-lg bg-black flex justify-center items-center">
                                        <img src={generatedStyleImage} alt="Generated Style" className="max-w-full max-h-full object-contain rounded-md"/>
                                    </div>
                                }
                            </div>
                         )}
                    </section>
                </div>

                {/* Right Column */}
                <div className="flex flex-col gap-6 p-6 bg-slate-900 rounded-xl border border-slate-800">
                    <section className="flex flex-col h-full">
                        <h2 className="text-xl font-semibold mb-3 text-white">Preview</h2>
                        <div className="flex-grow">
                        {appState === AppState.PREVIEW && finalImage && subjectImages.length > 0 ? (
                            <BeforeAfterSlider before={subjectImages[0].url} after={finalImage} />
                        ) : (
                            <div className="aspect-[4/5] h-full bg-slate-800/50 rounded-lg flex items-center justify-center">
                                <p className="text-slate-500">Preview sẽ hiển thị ở đây</p>
                            </div>
                        )}
                        </div>
                    </section>
                    
                    {styleSummary && (
                        <section className="bg-slate-800/50 p-4 rounded-lg">
                             <h3 className="font-semibold text-lg mb-3">Style Summary</h3>
                             <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                <div className="flex items-center gap-2">
                                    <span className="font-medium text-slate-400 w-24">Palette:</span>
                                    <div className="flex gap-1.5">
                                        {styleSummary.palette.map(color => <div key={color} className="w-5 h-5 rounded-full border-2 border-slate-600" style={{backgroundColor: color}}></div>)}
                                    </div>
                                </div>
                                <p><span className="font-medium text-slate-400">Ánh sáng:</span> {styleSummary.lighting}</p>
                                <p><span className="font-medium text-slate-400">Mood:</span> {styleSummary.mood}</p>
                                <p><span className="font-medium text-slate-400">DOF:</span> {styleSummary.dof}</p>
                                <p><span className="font-medium text-slate-400">Texture:</span> {styleSummary.texture}</p>
                                <p><span className="font-medium text-slate-400">Composition:</span> {styleSummary.composition}</p>
                             </div>
                        </section>
                    )}

                    <div className="mt-auto pt-6 flex flex-col gap-4">
                        <button 
                            onClick={handleReSynthesize} 
                            disabled={subjectImages.length === 0 || !isStyleSourceReady || isLoading}
                            className="w-full text-lg bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed transition-transform hover:scale-105"
                        >
                            Tạo ảnh phong cách (ReSynthesize)
                        </button>
                        {appState === AppState.PREVIEW && (
                            <div className="grid grid-cols-2 gap-4">
                                <button className="w-full bg-slate-700 text-white font-semibold py-2 px-4 rounded-md hover:bg-slate-600 transition-colors">Tạo thêm phiên bản (x4)</button>
                                <button onClick={handleExportImage} className="w-full bg-green-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-green-500 transition-colors">Xuất ảnh 2K</button>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </>
    );
};

export default PhotoRoomStudio;