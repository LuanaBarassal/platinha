import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Flower2, ImagePlus, X } from 'lucide-react';
import { useCreatePost } from '../hooks/usePosts';
import { useMyPlants } from '../../plants/hooks/usePlants';
import { postService } from '../services/postService';
import Button from '../../../shared/components/ui/Button';
import Spinner from '../../../shared/components/ui/Spinner';
import styles from './CreatePostForm.module.css';

const postSchema = z.object({
  conteudo: z.string().min(1, 'Escreva algo no seu post').max(5000),
});

export default function CreatePostForm() {
  const [selectedPlantId, setSelectedPlantId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const { data: plantsData, isLoading: plantsLoading } = useMyPlants(1);
  const createPost = useCreatePost();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(postSchema),
  });

  const plants = plantsData?.itens || [];

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onSubmit = async (data) => {
    if (!selectedPlantId) return;
    let fotoPlanta = null;

    if (imageFile) {
      setIsUploading(true);
      try {
        const res = await postService.uploadPhoto(imageFile);
        fotoPlanta = res.dados?.url || null;
      } finally {
        setIsUploading(false);
      }
    }

    createPost.mutate({
      plantaId: selectedPlantId,
      conteudo: data.conteudo,
      fotoPlanta,
    });
  };

  const isPending = isUploading || createPost.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
      <div className={styles.plantPicker}>
        <label className={styles.label}>
          <Flower2 size={16} />
          Selecione uma planta
        </label>

        {plantsLoading && <Spinner size="sm" />}

        {!plantsLoading && !plants.length && (
          <p className={styles.hint}>
            Você precisa ter pelo menos uma planta pra criar um post.
          </p>
        )}

        {plants.length > 0 && (
          <div className={styles.plantGrid}>
            {plants.map((plant) => (
              <button
                key={plant.id}
                type="button"
                className={`${styles.plantOption} ${selectedPlantId === plant.id ? styles.selected : ''}`}
                onClick={() => setSelectedPlantId(plant.id)}
              >
                {plant.fotoPlanta ? (
                  <img src={plant.fotoPlanta} alt="" className={styles.plantImg} crossOrigin="anonymous" />
                ) : (
                  <div className={styles.plantPlaceholder}>
                    <Flower2 size={16} />
                  </div>
                )}
                <span>{plant.nomeComum || plant.nomeCientifico}</span>
              </button>
            ))}
          </div>
        )}

        {!selectedPlantId && plants.length > 0 && (
          <p className={styles.hint}>Escolha a planta relacionada ao post</p>
        )}
      </div>

      <div className={styles.textGroup}>
        <textarea
          className={`${styles.textarea} ${errors.conteudo ? styles.textareaError : ''}`}
          placeholder="Compartilhe algo sobre essa planta..."
          rows={5}
          maxLength={5000}
          {...register('conteudo')}
        />
        {errors.conteudo && (
          <span className={styles.error}>{errors.conteudo.message}</span>
        )}
      </div>

      <div className={styles.imageSection}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          id="post-image-input"
          style={{ display: 'none' }}
          onChange={handleImageChange}
        />
        {imagePreview ? (
          <div className={styles.imagePreview}>
            <img src={imagePreview} alt="Preview" className={styles.previewImg} />
            <button
              type="button"
              className={styles.removeImageBtn}
              onClick={handleRemoveImage}
              aria-label="Remover imagem"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <label htmlFor="post-image-input" className={styles.imageLabel}>
            <ImagePlus size={18} />
            Adicionar foto
          </label>
        )}
      </div>

      <Button
        type="submit"
        fullWidth
        size="lg"
        loading={isPending}
        disabled={!selectedPlantId || isPending}
      >
        {isUploading ? 'Enviando foto...' : 'Publicar'}
      </Button>
    </form>
  );
}
