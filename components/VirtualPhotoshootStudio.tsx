import React, { useState, useCallback } from 'react';
import { Dropzone } from './Dropzone';
import { useToast } from '../hooks/useToast';
import { CheckIcon, SpinnerIcon, WandIcon } from './Icons';
import { generatePhotoshoot, enhancePrompt } from '../services/geminiService';

type PhotoshootState = 'IDLE' | 'SELFIES_READY' | 'PROMPT_READY' | 'GENERATING' | 'PREVIEW';
type ImageFile = { file: File, url: string };

const PROMPT_CHIPS = ["#VănPhòngBiển", "#CướiTrongVườn", "#KhoMùaThu", "#CafeẤmÁp", "#TrưaTrênBiển", "#StudioXám", "#ThưViện", "#NhàGỗTrênNúi", "#ThànhPhốVềĐêm", "#GácXépTốiGiản"];

const LENS_PRESETS = [
    '24mm f/2.8 (Góc rộng, Môi trường)', 
    '35mm f/1.8 (Cổ điển, Đời thường)', 
    '50mm f/1.4 (Tự nhiên, Đa dụng)', 
    '50mm f/1.2 (Xoá phông cực đại)', 
    '85mm f/1.4 (Chân dung kinh điển)', 
    '135mm f/1.8 (Chân dung cận, nén hậu cảnh)', 
    '24-70mm f/2.8 (Zoom đa dụng)', 
    '70-200mm f/2.8 (Zoom tele)'
];
const LIGHTING_PRESETS = [
    'Ánh sáng cửa sổ mềm', 
    'Giờ vàng hoàng hôn', 
    'Softbox lớn 45°', 
    'Beauty dish từ trên cao', 
    'Ánh sáng 3 điểm cổ điển', 
    'Clamshell (vỏ sò) cho beauty', 
    'Rim light kịch tính (đèn viền)', 
    'Key + Kicker (chính + viền)'
];
const ASPECT_RATIO_PRESETS = ["4:5", "3:4", "1:1", "16:9"];

const VirtualPhotoshootStudio: React.FC = () => {
    const [state, setState] = useState<PhotoshootState>('IDLE');
    const [selfies, setSelfies] = useState<ImageFile[]>([]);
    const [prompt, setPrompt] = useState('');
    const [locks, setLocks] = useState({ face: true, body: true, clothing: false, hair: false });
    const [lens, setLens] = useState(LENS_PRESETS[4]);
    const [lighting, setLighting] = useState(LIGHTING_PRESETS[0]);
    const [aspectRatio, setAspectRatio] = useState(ASPECT_RATIO_PRESETS[0]);
    const [editPrompt, setEditPrompt] = useState('');
    
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [finalImage, setFinalImage] = useState<string | null>(null);

    const { showToast, ToastContainer } = useToast();

    const handleFileRead = (file: File, callback: (result: ImageFile) => void) => {
        const reader = new FileReader();
        reader.onloadend = () => callback({ file, url: reader.result as string });
        reader.readAsDataURL(file);
    };

    const handleSelfieDrop = useCallback((files: FileList) => {
        if (selfies.length + files.length > 4) {
            showToast("Chỉ có thể tải lên tối đa 4 ảnh selfie.", "warning");
            return;
        }
        Array.from(files).forEach(file => {
            handleFileRead(file, (result) => {
                setSelfies(prev => [...prev, result]);
            });
        });
        setState('SELFIES_READY');
        showToast(`Đã thêm ${files.length} ảnh.`, "success");
    }, [selfies.length, showToast]);

    const removeSelfie = (indexToRemove: number) => {
        setSelfies(prev => prev.filter((_, index) => index !== indexToRemove));
    };

    const handleEnhancePrompt = async () => {
        if (!prompt) return showToast("Vui lòng nhập mô tả trước.", "warning");
        setIsLoading(true);
        setLoadingMessage("Đang mở rộng mô tả...");
        try {
            const enhanced = await enhancePrompt(prompt);
            setPrompt(enhanced);
            showToast("Mô tả đã được tinh chỉnh.", "info");
        } catch (e) {
            showToast((e as Error).message, "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleRandomPrompt = () => {
        const randomPrompts = [
            "Văn phòng giám đốc nhìn ra biển, cửa sổ kính suốt từ trần đến sàn, bàn đá cẩm thạch có sổ tay và bút, nắng sớm chiếu xiên 35° từ bên phải, tông màu trung tính ấm, DOF nông, hậu cảnh sạch sẽ, ánh sáng viền điện ảnh.",
            "Quán bar trên sân thượng lúc hoàng hôn ở một thành phố nhộn nhịp, hiệu ứng bokeh đẹp từ đèn thành phố, đang cầm một ly nước, ánh sáng màu hổ phách ấm áp, tâm trạng thư thái.",
            "Studio ảnh xám tối giản, ánh sáng softbox 2 điểm chuyên nghiệp, phong cách chụp ảnh doanh nhân, lấy nét sắc sảo.",
            "Quán cà phê ấm cúng bên cửa sổ vào một ngày mưa, ánh sáng ngược từ cửa sổ, hơi nước bốc lên từ tách cà phê, tâm trạng ấm áp và mời gọi.",
        ];
        const random = randomPrompts[Math.floor(Math.random() * randomPrompts.length)];
        setPrompt(random);
    };

    const handleGenerate = async () => {
        if (selfies.length < 3) return showToast("Cần ít nhất 3 ảnh selfie.", "warning");
        if (!prompt) return showToast("Vui lòng nhập mô tả bối cảnh.", "warning");

        setIsLoading(true);
        setLoadingMessage("Đang tạo buổi chụp ảo...");
        setState('GENERATING');
        
        try {
            const fullPrompt = `${prompt} (Ống kính: ${lens}, Kiểu ánh sáng: ${lighting})`;
            const imageInput = selfies.map(s => ({ url: s.url, type: s.file.type }));
            const resultUrl = await generatePhotoshoot(imageInput, fullPrompt, locks, aspectRatio);
            setFinalImage(resultUrl);
            setState('PREVIEW');
            showToast("Tạo ảnh thành công!", "success");
        } catch(e) {
            showToast((e as Error).message, "error");
            setState('SELFIES_READY');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleExport = () => {
        if (!finalImage) return;
        const link = document.createElement('a');
        link.href = finalImage;
        link.download = `virtual_photoshoot_${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast("Đã xuất ảnh 2K.", "success");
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
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="flex flex-col gap-6 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
                    <h2 className="text-xl font-semibold text-amber-400">1. Tải 3–4 ảnh khuôn mặt của bạn</h2>
                    <Dropzone onFileDrop={handleSelfieDrop} label="Kéo & thả hoặc Nhấn để chọn" inputId="selfie-dropzone" className="h-40" />
                    <div className="grid grid-cols-4 gap-3">
                        {selfies.map((image, index) => (
                            <div key={index} className="relative group aspect-square">
                                <img src={image.url} alt={`Selfie ${index + 1}`} className="w-full h-full object-cover rounded-md" />
                                <button onClick={() => removeSelfie(index)} className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs">&#x2715;</button>
                            </div>
                        ))}
                    </div>
                    <p className="text-xs text-gray-500">Gợi ý: Nền đơn giản, không đeo kính phản quang, tóc gọn gàng.</p>
                     <div className="mt-4 space-y-3 border-t border-gray-800 pt-4">
                        <label className="flex items-center gap-3 cursor-not-allowed opacity-70">
                            <div className="w-5 h-5 flex items-center justify-center rounded bg-amber-600 text-white"><CheckIcon className="w-4 h-4" /></div>
                            <span>Face Identity Lock 100% <span className="text-gray-400">(bắt buộc)</span></span>
                        </label>
                         <label className="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" checked={locks.body} onChange={() => setLocks(p => ({...p, body: !p.body}))} className="sr-only peer" />
                            <div className="w-5 h-5 flex items-center justify-center rounded bg-gray-700 peer-checked:bg-amber-600 text-white transition-colors"><CheckIcon className={`w-4 h-4 transition-opacity ${locks.body ? 'opacity-100' : 'opacity-0'}`} /></div>
                            <span>Khóa Dáng</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" checked={locks.clothing} onChange={() => setLocks(p => ({...p, clothing: !p.clothing}))} className="sr-only peer" />
                            <div className="w-5 h-5 flex items-center justify-center rounded bg-gray-700 peer-checked:bg-amber-600 text-white transition-colors"><CheckIcon className={`w-4 h-4 transition-opacity ${locks.clothing ? 'opacity-100' : 'opacity-0'}`} /></div>
                            <span>Khóa Trang phục</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" checked={locks.hair} onChange={() => setLocks(p => ({...p, hair: !p.hair}))} className="sr-only peer" />
                            <div className="w-5 h-5 flex items-center justify-center rounded bg-gray-700 peer-checked:bg-amber-600 text-white transition-colors"><CheckIcon className={`w-4 h-4 transition-opacity ${locks.hair ? 'opacity-100' : 'opacity-0'}`} /></div>
                            <span>Khóa Kiểu tóc</span>
                        </label>
                    </div>
                </div>

                {/* Center Column */}
                <div className="flex flex-col gap-6 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
                    <h2 className="text-xl font-semibold text-amber-400">2. Mô tả bối cảnh & Thiết lập</h2>
                    <div className="relative">
                         <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="VD: văn phòng view biển, cửa kính lớn ánh nắng sớm, bàn gỗ, bokeh nhẹ." rows={6} className="w-full bg-gray-950 border border-gray-700 rounded-md p-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all pr-24"></textarea>
                         <div className="absolute top-2 right-2 flex flex-col gap-2">
                            <button onClick={handleEnhancePrompt} title="Mở rộng Mô tả" className="p-2 bg-amber-600 rounded-md hover:bg-amber-500 transition-colors"><WandIcon className="w-5 h-5 text-white" /></button>
                            <button onClick={handleRandomPrompt} title="Mô tả Ngẫu nhiên" className="p-2 bg-gray-600 rounded-md hover:bg-gray-500 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-white"><path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 0 1-9.201 2.466l-.312-.311h2.433a.75.75 0 0 0 0-1.5H3.989a.75.75 0 0 0-.75.75v4.242a.75.75 0 0 0 1.5 0v-2.43l.31.31a7 7 0 0 0 11.712-3.138.75.75 0 0 0-1.449-.39Z" clipRule="evenodd" /><path d="M4.688 8.576a5.5 5.5 0 0 1 9.201-2.466l.312.311h-2.433a.75.75 0 0 0 0 1.5h4.242a.75.75 0 0 0 .75-.75V3.989a.75.75 0 0 0-1.5 0v2.43l-.31-.31a7 7 0 0 0-11.712 3.138.75.75 0 0 0 1.449.39Z" /></svg>
                            </button>
                         </div>
                    </div>
                    <div className="flex flex-wrap gap-2">{PROMPT_CHIPS.map(chip => (<button key={chip} onClick={() => setPrompt(p => `${p} ${chip.replace('#', '')}`)} className="px-2 py-1 bg-gray-700 text-xs rounded-full hover:bg-amber-600 transition-colors">{chip}</button>))}</div>
                     <div>
                        <h3 className="text-sm font-medium mb-2 text-gray-300">Ống kính</h3>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">{LENS_PRESETS.map(p => <button key={p} onClick={()=>setLens(p)} className={`px-3 py-1.5 text-xs rounded-md transition-colors ${lens === p ? 'bg-amber-500 text-black font-bold' : 'bg-gray-700 hover:bg-gray-600'}`}>{p}</button>)}</div>
                    </div>
                     <div>
                        <h3 className="text-sm font-medium mb-2 text-gray-300">Ánh sáng</h3>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">{LIGHTING_PRESETS.map(p => <button key={p} onClick={()=>setLighting(p)} className={`px-3 py-1.5 text-xs rounded-md transition-colors ${lighting === p ? 'bg-amber-500 text-black font-bold' : 'bg-gray-700 hover:bg-gray-600'}`}>{p}</button>)}</div>
                    </div>
                     <div>
                        <h3 className="text-sm font-medium mb-2 text-gray-300">Tỉ lệ ảnh</h3>
                        <div className="grid grid-cols-4 gap-2">{ASPECT_RATIO_PRESETS.map(ar => <button key={ar} onClick={()=>setAspectRatio(ar)} className={`px-3 py-1.5 text-xs rounded-md transition-colors ${aspectRatio === ar ? 'bg-amber-500 text-black font-bold' : 'bg-gray-700 hover:bg-gray-600'}`}>{ar}</button>)}</div>
                    </div>
                    <button onClick={handleGenerate} disabled={isLoading || selfies.length < 3 || !prompt} className="w-full mt-auto text-lg bg-amber-500 text-black font-bold py-3 px-4 rounded-lg hover:bg-amber-400 disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-transform hover:scale-105">Tạo buổi chụp ảo</button>
                </div>

                {/* Right Column */}
                <div className="flex flex-col gap-6 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
                    <h2 className="text-xl font-semibold text-amber-400">3. Kết quả</h2>
                    <div className="w-full bg-gray-900 rounded-lg flex items-center justify-center" style={{ aspectRatio: aspectRatio.replace(':', ' / ') }}>
                        {finalImage ? (
                            <img src={finalImage} alt="Generated photoshoot" className="w-full h-full object-contain rounded-lg" />
                        ) : (
                             <p className="text-gray-500">Kết quả sẽ hiển thị ở đây</p>
                        )}
                    </div>
                    {state === 'PREVIEW' && (
                        <div className="flex flex-col gap-2">
                            <label htmlFor="edit-prompt" className="text-sm font-medium text-gray-300">Chỉnh sửa thêm</label>
                            <div className="relative">
                                <textarea 
                                    id="edit-prompt"
                                    value={editPrompt} 
                                    onChange={e => setEditPrompt(e.target.value)} 
                                    placeholder="VD: thêm một chiếc vòng cổ, đổi màu áo thành xanh dương..." 
                                    rows={2} 
                                    className="w-full bg-gray-950 border border-gray-700 rounded-md p-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                                />
                                <button disabled className="absolute bottom-2 right-2 px-3 py-1.5 text-sm bg-gray-600 text-gray-400 font-semibold rounded-md cursor-not-allowed">Chỉnh sửa</button>
                            </div>
                        </div>
                    )}
                    {state === 'PREVIEW' && (
                        <div className="grid grid-cols-2 gap-4 mt-auto">
                            <button onClick={handleGenerate} disabled={isLoading} className="w-full bg-gray-700 text-white font-semibold py-2 px-4 rounded-md hover:bg-gray-600 transition-colors disabled:opacity-50">Tạo lại</button>
                            <button onClick={handleExport} className="w-full bg-teal-500 text-white font-semibold py-2 px-4 rounded-md hover:bg-teal-400 transition-colors">Xuất ảnh 2K</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VirtualPhotoshootStudio;