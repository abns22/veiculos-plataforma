import React, { useState } from 'react';
import { Eye, X } from 'lucide-react';
import ImageModal from './ImageModal';

interface ImageGalleryProps {
  images: string[];
  onImageReorder?: (reorderedImages: string[]) => void;
  onImageRemove?: (index: number) => void;
  isEditable?: boolean;
  className?: string;
}

const ImageGallery: React.FC<ImageGalleryProps> = ({
  images,
  onImageReorder,
  onImageRemove,
  isEditable = false,
  className = ''
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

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
        <p className="text-gray-500">Nenhuma imagem disponível</p>
      </div>
    );
  }

  return (
    <>
      <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 ${className}`}>
        {images.map((image, index) => (
          <div
            key={index}
            className="relative group cursor-pointer rounded-lg overflow-hidden aspect-square"
            onClick={() => handleImageClick(index)}
          >
            <img
              src={image}
              alt={`Imagem ${index + 1}`}
              className="w-full h-full object-cover transition-transform group-hover:scale-105"
            />
            
            {/* Overlay com ícone de visualizar */}
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
              <Eye className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={24} />
            </div>

            {/* Botão de remover (se editável) */}
            {isEditable && onImageRemove && (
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
              <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                Principal
              </div>
            )}
          </div>
        ))}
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

export default ImageGallery;
