import React, { useState, useRef } from 'react';
import {
    Box,
    Typography,
    IconButton,
    Paper,
    Grid,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import DeleteIcon from '@mui/icons-material/Delete';

const ImageSlot = ({
    label,
    image,
    onDropFiles,
    onRemove,
    isPrimary = false,
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const inputRef = useRef(null);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = Array.from(e.dataTransfer.files || []).filter((f) =>
            f.type.startsWith('image/')
        );
        if (files.length > 0) {
            onDropFiles(files);
        }
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files || []).filter((f) =>
            f.type.startsWith('image/')
        );
        if (files.length > 0) {
            onDropFiles(files);
        }
        e.target.value = '';
    };

    return (
        <Paper
            variant="outlined"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !image && inputRef.current?.click()}
            sx={{
                position: 'relative',
                height: isPrimary ? 200 : 130,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                p: 2,
                cursor: image ? 'default' : 'pointer',
                overflow: 'hidden',
                borderStyle: image ? 'solid' : 'dashed',
                borderWidth: 2,
                borderColor: isDragging ? 'primary.main' : 'divider',
                bgcolor: isDragging ? 'action.hover' : 'background.paper',
                '&:hover': {
                    borderColor: image ? 'divider' : 'primary.main',
                    bgcolor: image ? 'background.paper' : 'action.hover',
                },
            }}
        >
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                multiple
                style={{ display: 'none' }}
                onChange={handleFileChange}
            />

            {image ? (
                <>
                    <Box
                        component="img"
                        src={image.preview}
                        alt={label}
                        sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            onRemove();
                        }}
                        sx={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            bgcolor: 'rgba(0, 0, 0, 0.6)',
                            color: 'common.white',
                            '&:hover': { bgcolor: 'error.main' },
                        }}
                    >
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </>
            ) : (
                <>
                    {isPrimary ? (
                        <CloudUploadIcon color="primary" sx={{ fontSize: 44, mb: 1 }} />
                    ) : (
                        <AddPhotoAlternateIcon color="action" sx={{ fontSize: 32, mb: 1 }} />
                    )}
                    <Typography
                        variant={isPrimary ? 'subtitle1' : 'body2'}
                        fontWeight={600}
                        color="text.primary"
                    >
                        {label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Drag & drop or click to browse
                    </Typography>
                </>
            )}
        </Paper>
    );
};

export default function DragAndDrop({
    images = [],
    setImages,
    onChange,
    maxImages = 10,
}) {
    const syncState = (nextImages) => {
        setImages(nextImages);
        onChange?.(nextImages.map((item) => item?.file || null));
    };

    const handleAddFiles = (targetIndex, files) => {
        const mapped = files.map((file) => ({
            file,
            preview: URL.createObjectURL(file),
        }));

        const updated = [...images];

        // Revoke old blob URL if replacing an existing slot
        if (updated[targetIndex]?.preview?.startsWith('blob:')) {
            URL.revokeObjectURL(updated[targetIndex].preview);
        }

        // First file goes into targetIndex; any extra multi-selected files append after
        updated[targetIndex] = mapped[0];
        if (mapped.length > 1) {
            updated.push(...mapped.slice(1));
        }

        // Clean out any accidental null gaps beyond index 0 and cap at maxImages
        const normalized = updated
            .filter((item, idx) => idx === 0 || Boolean(item))
            .slice(0, maxImages);

        syncState(normalized);
    };

    const handleRemoveImage = (index) => {
        const updated = [...images];
        if (updated[index]?.preview?.startsWith('blob:')) {
            URL.revokeObjectURL(updated[index].preview);
        }

        if (index === 0) {
            // If cover is removed, promote the next image to cover (or leave slot 0 empty)
            if (updated.length > 1) {
                updated.shift();
            } else {
                updated[0] = null;
            }
        } else {
            updated.splice(index, 1);
        }

        syncState(updated);
    };

    // Secondary images are indices 1..N
    const secondaryImages = images.slice(1).filter(Boolean);
    const totalCount = (images[0] ? 1 : 0) + secondaryImages.length;
    const canAddMore = Boolean(images[0]) && totalCount < maxImages;

    return (
        <Box sx={{ width: '100%', maxWidth: 600 }}>
            <Grid container spacing={2}>
                {/* Primary Main Cover Slot (Index 0) */}
                <Grid size={12}>
                    <ImageSlot
                        label="Main Cover Image"
                        image={images[0] || null}
                        isPrimary
                        onDropFiles={(files) => handleAddFiles(0, files)}
                        onRemove={() => handleRemoveImage(0)}
                    />
                </Grid>

                {/* Dynamic Secondary Image Slots (Indices 1..N) */}
                {secondaryImages.map((img, idx) => {
                    const actualIndex = idx + 1;
                    return (
                        <Grid key={img.preview || actualIndex} size={6}>
                            <ImageSlot
                                label={`Additional Image ${actualIndex}`}
                                image={img}
                                onDropFiles={(files) => handleAddFiles(actualIndex, files)}
                                onRemove={() => handleRemoveImage(actualIndex)}
                            />
                        </Grid>
                    );
                })}

                {/* Trailing "+ Add Image" Slot (scales automatically as images are added) */}
                {canAddMore && (
                    <Grid size={6}>
                        <ImageSlot
                            label={`Additional Image ${secondaryImages.length + 1}`}
                            image={null}
                            onDropFiles={(files) =>
                                handleAddFiles(secondaryImages.length + 1, files)
                            }
                            onRemove={() => { }}
                        />
                    </Grid>
                )}
            </Grid>
        </Box>
    );
}