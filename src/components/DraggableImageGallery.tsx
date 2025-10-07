import React, { useState } from 'react';
import { Eye, X, GripVertical } from 'lucide-react';
import ImageModal from './ImageModal';

interface DraggableImageGalleryProps {
  images: string[];
  onImageReorder: (reorderedImages: string[]) => void;
  onImageRemove?: (index: number) => void;
  className?: string;
}

const DraggableImageGallery: React.FC<DraggableImageGalleryProps> = ({
  images,
  onImageReorder,
  onImageRemove,
  className = ''
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
    (e.currentTarget as HTMLElement).style.opacity = '0.5';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    
    const draggedIndex = parseInt(e.dataTransfer.getData('text/plain'));
    
    if (draggedIndex === dropIndex) {
      setDraggedIndex(null);
      return;
    }

    const newImages = [...images];
    const draggedImage = newImages[draggedIndex];
    
    // Remove a imagem da posição original
    newImages.splice(draggedIndex, 1);
    
    // Insere na nova posição
    newImages.splice(dropIndex, 0, draggedImage);
    
    onImageReorder(newImages);
    setDraggedIndex(null);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    (e.currentTarget as HTMLElement).style.opacity = '1';
    setDraggedIndex(null);
  };

  const handleImageClick = (index: number) => {
    setCurrentImageIndex(index);
    setIsModalOpen(true);
  };

  const handleImageSelect = (index: number) => {
    setCurrentImageIndex(index);
  };

  const handleNext = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrev = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleClose = () => {
    setIsModalOpen(false);
  };

  if (images.length === 0) {
    return (
      <div className={`flex items-center justify-center h-64 bg-gray-100 rounded-lg ${className}`}>
        <p className="text-gray-500">Nenhuma imagem carregada</p>
      </div>
    );
  }

  return (
    <>
      <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 ${className}`}>
        {images.map((image, index) => (
          <div
            key={`image-${index}`}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDrop={(e) => handleDrop(e, index)}
            onDragEnd={handleDragEnd}
            className={`relative group cursor-move rounded-lg overflow-hidden aspect-square transition-all ${
              draggedIndex === index ? 'opacity-50 scale-95' : 'hover:scale-105'
            }`}
            style={{ userSelect: 'none' }}
          >
            {/* Handle de arrastar */}
            <div className="absolute top-2 left-2 z-10 p-1 bg-black bg-opacity-50 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity">
              <GripVertical size={16} />
            </div>

            {/* Imagem */}
            <div onClick={() => handleImageClick(index)}>
              <img
                src={image}
                alt={`Imagem ${index + 1}`}
                className="w-full h-full object-cover transition-transform group-hover:scale-105"
              />
              
              {/* Overlay com ícone de visualizar */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                <Eye className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={24} />
              </div>
            </div>

            {/* Botão de remover */}
            {onImageRemove && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onImageRemove(index);
                }}
                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
              >
                <X size={16} />
              </button>
            )}

            {/* Indicador de primeira imagem */}
            {index === 0 && (
              <div className="absolute bottom-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                Principal
              </div>
            )}

            {/* Número da ordem */}
            <div className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
              {index + 1}
            </div>
          </div>
        ))}
      </div>

      {/* Instruções */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-700">
          💡 <strong>Dica:</strong> Arraste as imagens para reordená-las. A primeira imagem será exibida como principal no anúncio.
        </p>
      </div>

      {/* Modal de ampliação */}
      <ImageModal
        images={images}
        currentIndex={currentImageIndex}
        isOpen={isModalOpen}
        onClose={handleClose}
        onNext={handleNext}
        onPrev={handlePrev}
        onImageSelect={handleImageSelect}
      />
    </>
  );
};

export default DraggableImageGallery;
