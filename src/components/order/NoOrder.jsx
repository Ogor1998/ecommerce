import { Box, Button, Paper, Typography } from '@mui/material'
import React from 'react'
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import { Link as RouterLink } from 'react-router-dom';

const NoOrder = () => {
    return (
        <Paper elevation={4} sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexDirection: 'column',
            height: '320px',
            gap: '12px'
        }}>
            <Box sx={{
                height: '72px',
                width: '72px',
                borderRadius: '50%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                // border: '1px solid #000',
                backgroundColor: '#F3F4F6'
            }}>
                <ShoppingBagIcon />
            </Box>
            <Typography variant="body1" sx={{ fontWeight: '700', fontSize: '20px' }}>No Orders Yet</Typography>
            <Typography variant="body1" sx={{ fontSize: '14px', color: '#6B7280' }}>Looks like you haven't placed your first order.</Typography>
            <Button variant='contained' component={RouterLink} to={`/products/shop`} size='large'>Start Shopping</Button>
        </Paper>
    )
}

export default NoOrder