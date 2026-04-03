import { useEffect, useRef } from 'react';
import * as fabric from 'fabric';
import useGameStore from '../store/useGameStore';

const GameCanvas = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
    const { socket, roomId, currentDrawerId, word, isGameStarted, wordLength } = useGameStore();

    const isDrawer = socket?.id === currentDrawerId;

    useEffect(() => {
        if (!canvasRef.current) return;

        const canvas = new fabric.Canvas(canvasRef.current, {
            isDrawingMode: false,
            width: 1270,
            height: 550,
            backgroundColor: '#ffffff',
            selection: false
        });

        canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
        canvas.freeDrawingBrush.width = 5;
        canvas.freeDrawingBrush.color = '#000000';

        fabricCanvasRef.current = canvas;

        let isMouseDown = false;

        const onMouseDown = (opt: any) => {
            if (!isDrawer || !isGameStarted || !opt.scenePoint) return;
            isMouseDown = true;
            console.log("debug: drawer started drawing");
            const pointer = opt.scenePoint;

            socket?.emit('draw_data', {
                roomId,
                type: 'start',
                x: pointer.x,
                y: pointer.y,
                color: canvas.freeDrawingBrush?.color || '#000000',
                size: canvas.freeDrawingBrush?.width || 5
            });
        };

        const onMouseMove = (opt: any) => {
            if (!isMouseDown || !isDrawer || !isGameStarted || !canvas.isDrawingMode || !opt.scenePoint) return;
            const pointer = opt.scenePoint;
            socket?.emit('draw_data', { roomId, type: 'move', x: pointer.x, y: pointer.y });
        };

        const onMouseUp = () => {
            isMouseDown = false;
            if (!isDrawer || !isGameStarted) return;
            socket?.emit('draw_data', { roomId, type: 'end' });
        };

        canvas.on('mouse:down', onMouseDown);
        canvas.on('mouse:move', onMouseMove);
        canvas.on('mouse:up', onMouseUp);

        let currentReceivePath: string = '';
        let currentPathObj: fabric.Path | null = null;

        const handleRelay = (data: any) => {
            if (isDrawer) return;

            if (data.type === 'start') {
                currentReceivePath = `M ${data.x} ${data.y} L ${data.x} ${data.y}`;

                currentPathObj = new fabric.Path(currentReceivePath, {
                    stroke: data.color || '#000000',
                    strokeWidth: data.size || 5,
                    fill: 'transparent',
                    strokeLineCap: 'round',
                    strokeLineJoin: 'round',
                    selectable: false,
                    evented: false
                });
                canvas.add(currentPathObj);
            } else if (data.type === 'move' && currentPathObj) {
                currentReceivePath += ` L ${data.x} ${data.y}`;
                canvas.remove(currentPathObj);
                currentPathObj = new fabric.Path(currentReceivePath, {
                    stroke: currentPathObj.stroke,
                    strokeWidth: currentPathObj.strokeWidth,
                    fill: 'transparent',
                    strokeLineCap: 'round',
                    strokeLineJoin: 'round',
                    selectable: false,
                    evented: false
                });
                canvas.add(currentPathObj);
            } else if (data.type === 'end') {
                currentReceivePath = '';
                currentPathObj = null;
            }
            canvas.renderAll();
        };

        socket?.on('draw_data_relay', handleRelay);

        socket?.on('clear_canvas_relay', () => {
            console.log("debug: clearing canvas as requested by server");
            canvas.clear();
            canvas.backgroundColor = '#ffffff';

            canvas.renderAll();
        });

        return () => {
            canvas.off('mouse:down', onMouseDown);
            canvas.off('mouse:move', onMouseMove);
            canvas.off('mouse:up', onMouseUp);
            socket?.off('draw_data_relay', handleRelay);
            socket?.off('clear_canvas_relay');
            canvas.dispose();
        };
    }, [socket, roomId, isDrawer, isGameStarted]);

    useEffect(() => {
        if (!fabricCanvasRef.current) return;
        const canvas = fabricCanvasRef.current;

        canvas.isDrawingMode = isDrawer && isGameStarted;

        if (canvas.isDrawingMode && canvas.freeDrawingBrush) {
            canvas.freeDrawingBrush.width = 5;
            canvas.freeDrawingBrush.color = '#000000';
        }
        canvas.renderAll();
    }, [isDrawer, isGameStarted]);

    const handleClear = () => {
        if (!isDrawer) return;
        socket?.emit('clear_canvas', { roomId });
    };

    return (
        <div className="flex flex-col gap-4 relative">
            <div className="bg-slate-800 text-white rounded-xl p-4 flex justify-between items-center shadow-lg px-8 border border-slate-700">
                <div className="flex flex-col">
                    <span className="text-[10px] uppercase opacity-70 tracking-widest font-bold">Word to guess</span>
                    <span className="text-2xl font-mono tracking-[0.5em] font-bold text-green-500">
                        {isDrawer ? word : "_ ".repeat(wordLength || 0).trim()}
                    </span>
                </div>
                {isDrawer && (
                    <button onClick={handleClear} className="bg-red-600 hover:bg-red-500 p-2 px-4 rounded-lg font-bold text-xs uppercase tracking-tighter transition-all active:scale-95 text-white">Clear Board</button>
                )}
            </div>

            <div className="bg-white rounded-xl shadow-2xl overflow-hidden cursor-crosshair">
                <canvas ref={canvasRef} />
            </div>

            {!isGameStarted && (
                <div className="absolute inset-0 top-20 bg-black/80 backdrop-blur-sm rounded-xl flex items-center justify-center text-white text-3xl font-bold uppercase tracking-tighter z-10 border border-slate-800">
                    Waiting for Host...
                </div>
            )}
        </div>
    );
};

export default GameCanvas;

