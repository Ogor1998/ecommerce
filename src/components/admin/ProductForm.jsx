import React, { useEffect, useState } from 'react'
import { Grid, Paper, Box, Button, Typography, TextField, CircularProgress } from '@mui/material';
import DragAndDrop from '../common/DragAndDrop';
import { Checkbox, FormControlLabel } from '@mui/material';
import { fetchProduct, newProduct, updateProduct } from '../../api/products';
import { useNotification } from '../../context/NotificationContext';
import AddIcon from '@mui/icons-material/Add';
import { useNavigate, useParams } from 'react-router-dom';
import { Link as RouterLink } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const ProductForm = () => {
    const [product, setProduct] = useState({})
    const [images, setImages] = useState([]);
    const { slug } = useParams()
    const navigate = useNavigate()

    const [errors, setErrors] = useState({})
    const { setMessage } = useNotification()
    const [saving, setSaving] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        price: '',
        stock: '',
        isActive: '',
        category: '',

    })

    useEffect(() => {
        const fetchData = async () => {
            if (!slug) return;
            try {
                const res = await fetchProduct(slug)
                const data = res.data
                setProduct(res.data)
                setFormData({
                    name: data?.name || '',
                    slug: data?.slug || '',
                    description: data?.description || '',
                    price: data?.price || '',
                    stock: data?.stock || '',
                    isActive: Boolean(data?.isActive) || '',
                    category: data?.category || '',


                });
                const existing = data?.images || [];
                setImages(existing.map((url) => ({ preview: url })));
            } catch (err) {
                setMessage({
                    text: err?.response?.data?.message,
                    severity: 'error'
                })
            }
        }
        fetchData()
    }, [slug])
    console.log('this is product', product)

    console.log('this should be images array', images)
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const validate = () => {
        const next = {}
        if (formData.name.trim() === '') next.name = 'Product name cannot be empty';
        if (formData.slug.trim() === '') next.slug = 'Product slug cannot be empty';
        if (formData.description.trim() === '') next.description = 'Enter product description';
        if (formData.category.trim() === '') next.category = 'Enter product category. E.g Headphones';
        const priceStr = String(formData.price ?? '').trim();
        if (!priceStr || Number.isNaN(Number(priceStr)) || Number(priceStr) < 0) {
            next.price = 'Product price must be a valid number';
        }

        const stockStr = String(formData.stock ?? '').trim();
        if (!stockStr || Number.isNaN(Number(stockStr)) || Number(stockStr) < 0) {
            next.stock = 'Product stock must be a valid number';
        }
        setErrors(next)
        return Object.keys(next).length === 0
    }
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return
        const form = new FormData();

        form.append('name', formData.name)
        form.append('slug', formData.slug)
        form.append('description', formData.description)
        form.append('price', formData.price)
        form.append('category', formData.category)
        form.append('stock', formData.stock)
        form.append('isActive', formData.isActive)

        images.forEach((item) => {
            if (!item) return;

            const actualFile = item instanceof File ? item : item.file;

            if (actualFile instanceof File || actualFile instanceof Blob) {
                form.append('images', actualFile);
            } else if (typeof item.preview === 'string' && item.preview.startsWith('http')) {
                form.append('existingImages', item.preview);
            }
        });

        setSaving(true)
        try {
            const res = product._id
                ? await updateProduct(slug, form)
                : await newProduct(form);
            setMessage({ text: res.data.message, severity: 'success' });
            navigate(`/products/${res.data.product.slug}`)
        } catch (err) {
            setMessage({
                text: err?.response?.data?.message,
                severity: 'error'
            })
        } finally {
            setSaving(false)
        }

    }
    return (
        <Box
            component='form'
            onSubmit={handleSubmit}
            sx={{ flexGrow: 1, p: 2, backgroundColor: '#E5E7EB' }}>
            <Grid container spacing={2}>
                {/* Top Row: Full Width (12/12 = 100%) */}
                <Grid size={12}>
                    <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#fff' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Button
                                component={RouterLink}
                                to={`/admin/products`}
                                startIcon={
                                    <ArrowBackIcon />
                                }
                                variant='outlined'
                            >Back to Products</Button>
                            <Typography sx={{ fontWeight: '700' }}>Add a new Product</Typography>
                            <Box sx={{ display: 'flex', gap: '10px' }}>
                                <Button variant='outlined'>Discard</Button>
                                <Button variant='contained'
                                    type='submit'
                                    disabled={saving}
                                    startIcon={
                                        saving ? <CircularProgress /> : <AddIcon />
                                    }
                                >{saving ? 'Saving' : 'Save'}</Button>
                            </Box>
                        </Box>
                    </Paper>
                </Grid>

                {/* Bottom Left: ~60% Width (7/12 = 58.3%) */}


                <Grid size={{ xs: 12, md: 7, }} spacing={2}>
                    <Paper sx={{ p: 2, mb: 3, display: 'flex', gap: '16px', flexDirection: 'column' }} >
                        <Typography sx={{ fontWeight: '700' }}>General Information</Typography>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Typography component='label' sx={{ fontSize: '13px' }}>Name</Typography>
                            <TextField placeholder='Enter Product name' name='name'
                                helperText={errors.name}
                                error={!!errors.name}
                                value={formData.name}
                                onChange={handleChange} />
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Typography component='label' sx={{ fontSize: '13px' }}>Slug</Typography>
                            <TextField placeholder='Enter Product Slug'
                                helperText={errors.slug}
                                name='slug'
                                value={formData.slug}
                                error={!!errors.slug}
                                onChange={handleChange} />
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Typography component='label' sx={{ fontSize: '13px' }}>Description</Typography>
                            <TextField placeholder='Enter Product Description'
                                name='description'
                                helperText={errors.description}
                                error={!!errors.description}
                                value={formData.description}
                                onChange={handleChange} multiline />
                        </Box>
                    </Paper>
                    <Paper sx={{ p: 2 }}>
                        <Typography sx={{ mb: 3, fontWeight: '700' }}>Pricing & Inventory</Typography>
                        <Grid container spacing={2} size={12}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                    <Typography component="label" sx={{ fontSize: '0.8rem', fontWeight: '700' }}>Price</Typography>
                                    <TextField placeholder="Enter Product Price"
                                        helperText={errors.price}
                                        error={!!errors.price}
                                        name='price'
                                        value={formData.price}
                                        onChange={handleChange

                                        } fullWidth />
                                </Box>
                            </Grid>


                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                    <Typography component="label" sx={{ fontSize: '0.8rem', fontWeight: '700' }}>Stock quantity</Typography>
                                    <TextField placeholder="Enter Stock quantity"
                                        name='stock'
                                        error={!!errors.stock}
                                        helperText={errors.stock}
                                        value={formData.stock}
                                        onChange={handleChange} fullWidth />
                                </Box>
                            </Grid>

                        </Grid>


                    </Paper>
                </Grid>

                {/* Bottom Right: Remaining Space (~40% Width, 5/12 = 41.7%) */}
                <Grid size={{ xs: 12, md: 5 }}>
                    <Paper sx={{ p: 2, bgcolor: '#fff', mb: 2 }}>
                        <Typography sx={{ fontWeight: '700', mb: 2 }}>Product Media</Typography>
                        <DragAndDrop images={images} setImages={setImages} />
                    </Paper>
                    <Paper sx={{ p: 2, mb: 3, display: 'flex', gap: '16px', flexDirection: 'column' }} >
                        <Typography sx={{ fontWeight: '700' }}>Organisation & Status</Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Typography component="label" sx={{ fontSize: '0.8rem', fontWeight: '700' }}>Category</Typography>
                            <TextField placeholder="Enter category" name='category'
                                helperText={errors.category}
                                error={!!errors.category}
                                value={formData.category}
                                onChange={handleChange} fullWidth />
                        </Box>

                        <FormControlLabel control={
                            <Checkbox
                                checked={formData.isActive}
                                onChange={(e) => {
                                    setFormData((prev) => ({ ...prev, isActive: e.target.checked }));
                                }}
                                slotProps={{
                                    input: { 'aria-label': 'controlled' },
                                }}
                            />
                        } label="Active in store" />

                    </Paper>
                </Grid>
            </Grid >
        </Box >

    )
}

export default ProductForm