
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { VoxelEngine } from '../../services/VoxelEngine';
import { UIOverlay } from '../UIOverlay';
import { WelcomeScreen } from '../WelcomeScreen';
import { PromptModal } from '../PromptModal';
import { JsonModal } from '../JsonModal';
import { AppState, SavedModel, VoxelData } from '../../types';
import { Generators } from '../../utils/voxelGenerators';

export const VoxelApp: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<VoxelEngine | null>(null);
  
  const [voxelCount, setVoxelCount] = useState(0);
  const [appState, setAppState] = useState<AppState>(AppState.STABLE);
  const [currentBaseModel, setCurrentBaseModel] = useState('Eagle');
  
  const [customBuilds, setCustomBuilds] = useState<SavedModel[]>(() => {
    const saved = localStorage.getItem('voxel_custom_builds');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [customRebuilds, setCustomRebuilds] = useState<SavedModel[]>(() => {
    const saved = localStorage.getItem('voxel_custom_rebuilds');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('voxel_custom_builds', JSON.stringify(customBuilds));
  }, [customBuilds]);

  useEffect(() => {
    localStorage.setItem('voxel_custom_rebuilds', JSON.stringify(customRebuilds));
  }, [customRebuilds]);
  
  const [isAutoRotate, setIsAutoRotate] = useState(true);
  const [isInfoVisible, setIsInfoVisible] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isNightMode, setIsNightMode] = useState(false);
  
  const [promptModal, setPromptModal] = useState<{isOpen: boolean, mode: 'create' | 'morph'}>({
    isOpen: false,
    mode: 'create'
  });
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [jsonContent, setJsonContent] = useState('');

  useEffect(() => {
    if (containerRef.current && !engineRef.current) {
      engineRef.current = new VoxelEngine(
        containerRef.current,
        (state) => setAppState(state),
        (count) => setVoxelCount(count)
      );
      
      // Load initial model
      const initialData = Generators.Eagle();
      engineRef.current.loadInitialModel(initialData);
      
      // Auto-hide info after 5 seconds
      const timer = setTimeout(() => setIsInfoVisible(false), 5000);

      const handleResize = () => engineRef.current?.handleResize();
      window.addEventListener('resize', handleResize);

      return () => {
          clearTimeout(timer);
          window.removeEventListener('resize', handleResize);
          engineRef.current?.cleanup();
      };
    }
  }, []);

  const handleDismantle = () => engineRef.current?.dismantle();
  
  const handleRebuild = (type: 'Eagle' | 'Cat' | 'Rabbit' | 'Twins' | 'Robot' | 'House') => {
    const data = Generators[type]();
    engineRef.current?.rebuild(data);
    setCurrentBaseModel(type);
  };

  const handleNewScene = (type: 'Eagle') => {
    const data = Generators[type]();
    engineRef.current?.loadInitialModel(data);
    setCurrentBaseModel(type);
  };

  const handlePromptSubmit = async (prompt: string) => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const colors = engineRef.current?.getUniqueColors() || [];
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Create a voxel model of: ${prompt}. 
        Use these available colors if possible: ${colors.join(', ')}.
        Output as a JSON array of voxels {x, y, z, color (hex string)}.
        Keep the model within a 20x20x20 bounding box.
        Return ONLY the JSON.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
                z: { type: Type.NUMBER },
                color: { type: Type.STRING }
              },
              required: ["x", "y", "z", "color"]
            }
          }
        }
      });

      const data = JSON.parse(response.text) as VoxelData[];
      const newModel: SavedModel = { name: prompt, data };

      if (promptModal.mode === 'create') {
        engineRef.current?.loadInitialModel(data);
        setCustomBuilds(prev => [newModel, ...prev].slice(0, 5));
        setCurrentBaseModel('Custom');
      } else {
        engineRef.current?.rebuild(data);
        setCustomRebuilds(prev => [newModel, ...prev].slice(0, 5));
      }
    } catch (error) {
      console.error("Gemini failed:", error);
      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImportJson = () => {
    const input = prompt("Paste Voxel JSON here:");
    if (input) {
      try {
        const data = JSON.parse(input) as VoxelData[];
        engineRef.current?.loadInitialModel(data);
        setCurrentBaseModel('Imported');
      } catch (e) {
        alert("Invalid JSON format");
      }
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-100 overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />
      
      <WelcomeScreen visible={isInfoVisible} />
      
      <UIOverlay 
        voxelCount={voxelCount}
        appState={appState}
        currentBaseModel={currentBaseModel}
        customBuilds={customBuilds}
        customRebuilds={customRebuilds}
        isAutoRotate={isAutoRotate}
        isInfoVisible={isInfoVisible}
        isGenerating={isGenerating}
        isNightMode={isNightMode}
        onDismantle={handleDismantle}
        onRebuild={handleRebuild}
        onNewScene={handleNewScene}
        onSelectCustomBuild={(m) => engineRef.current?.loadInitialModel(m.data)}
        onSelectCustomRebuild={(m) => engineRef.current?.rebuild(m.data)}
        onPromptCreate={() => setPromptModal({ isOpen: true, mode: 'create' })}
        onPromptMorph={() => setPromptModal({ isOpen: true, mode: 'morph' })}
        onShowJson={() => {
          setJsonContent(engineRef.current?.getJsonData() || '');
          setIsJsonModalOpen(true);
        }}
        onImportJson={handleImportJson}
        onToggleRotation={() => {
          const newState = !isAutoRotate;
          setIsAutoRotate(newState);
          engineRef.current?.setAutoRotate(newState);
        }}
        onToggleNightMode={() => {
          const newState = !isNightMode;
          setIsNightMode(newState);
          engineRef.current?.setNightMode(newState);
        }}
        onTakeScreenshot={() => engineRef.current?.takeScreenshot()}
        onToggleInfo={() => setIsInfoVisible(!isInfoVisible)}
      />

      <PromptModal 
        isOpen={promptModal.isOpen}
        mode={promptModal.mode}
        onClose={() => setPromptModal({ ...promptModal, isOpen: false })}
        onSubmit={handlePromptSubmit}
      />

      <JsonModal 
        isOpen={isJsonModalOpen}
        data={jsonContent}
        onClose={() => setIsJsonModalOpen(false)}
      />
    </div>
  );
};
