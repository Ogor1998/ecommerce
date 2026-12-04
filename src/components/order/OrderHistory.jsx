import React, { useEffect, useState } from 'react'
import { Box, Typography, InputBase, Tabs, Tab, Button, Avatar, Divider, Paper } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search';
import { useSearchParams } from 'react-router-dom';
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { userOrders } from '../../api/orders';
import { formatTime } from '../../utils/formatTime';
import { formatPrice } from '../../utils/formatPrice';
import { changeTolocalCurrency } from '../../utils/changeTolocalCurrency';
import { Link as RouterLink } from 'react-router-dom';
import NoOrder from './NoOrder';
import OrdersDetailsComponent from './OrdersDetailsComponent';



const OrderHistory = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [orders, setOrders] = useState([])
    const [searchParams, setSearchParams] = useSearchParams();
    const status = searchParams.get('status') || 'all';
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const trimmed = searchQuery.trim();
        if (!trimmed) return;
        navigate(`/products/shop?q=${encodeURIComponent(trimmed)}`);


    };
    const statusTabs = [
        { value: 'all', label: 'All Orders' },
        { value: 'processing', label: 'Processing' },
        { value: 'paid', label: 'Paid' },
        { value: 'shipped', label: 'Shipped' },
        { value: 'delivered', label: 'Delivered' },
        { value: 'cancelled', label: 'Cancelled' },

    ];

    const updateParams = (changes, resetPage = true) => {
        const next = new URLSearchParams(searchParams);
        Object.entries(changes).forEach(([key, value]) => {
            if (!value || value === 'all') next.delete(key);
            else next.set(key, value);
        });
        if (resetPage) next.delete('page');
        setSearchParams(next);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await userOrders({
                    params: {
                        status: status !== 'all' ? status : undefined,
                    }
                })
                console.log(res.data)
                setOrders(res.data)
            } catch (err) {
                console.log(err?.response?.data?.message)
            }
        }
        fetchData()
    }, [status])


    const changeStatusColor = (status) => {
        const colorObj = {}
        colorObj.borderRadius = '15px'
        colorObj.textAlign = 'center'
        colorObj.fontSize = '12px'

        if (status === 'processing') {
            colorObj.color = '#B45309'
            colorObj.backgroundColor = '#FEF3C7'
        } else if (status === 'shipped') {
            colorObj.color = '#1D4ED8'
            colorObj.backgroundColor = '#DBEAFE'
        }
        else if (status === 'paid') {
            colorObj.color = '#16A34A'
            colorObj.backgroundColor = '#DCFCE7'
        }

        return colorObj
    }


    // if (orders.length === 0) {
    //     return <NoOrder />
    // }
    return (
        <Box sx={{ width: '1040px', height: '1432px', }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '24px' }}>
                <Box>
                    <Typography variant="body1" color="initial" sx={{ fontWeight: '700', fontSize: '28px' }}>
                        My Orders
                    </Typography>
                    <Typography variant="body1" color="initial" sx={{ fontSize: '14px' }}>
                        Track your purchases, download receipts, or buy again
                    </Typography>
                </Box>
                <Box
                    component="form"
                    onSubmit={handleSearchSubmit}
                    sx={{
                        display: { xs: 'none', sm: 'flex' },
                        alignItems: 'center',
                        bgcolor: '#F3F4F6',
                        border: '1px solid transparent',
                        borderRadius: 2,
                        px: 1.5,
                        py: 0.5,
                        width: { sm: 220, md: 300 },
                        transition: 'all 0.2s',
                        '&:focus-within': {
                            bgcolor: 'background.paper',
                            borderColor: 'secondary.main',
                        },
                    }}
                >
                    <SearchIcon sx={{ color: 'text.secondary', fontSize: 20, mr: 1 }} />
                    <InputBase
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        sx={{ fontSize: 14, width: '100%' }}
                    />
                </Box>
            </Box>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: 1, bgcolor: '#FAFAFA', }}>
                <Tabs
                    value={status}
                    onChange={(_, newValue) => updateParams({ status: newValue })}
                    variant="scrollable"
                    scrollButtons="auto"
                >
                    {statusTabs.map((tab) => (
                        <Tab
                            key={tab.value}
                            value={tab.value}
                            label={tab.label}
                            sx={{ textTransform: 'none', fontWeight: 600 }}
                        />
                    ))}
                </Tabs>
            </Box>
            <Box
                sx={{
                    width: '1040px',
                    minHeight: '247px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: "24px",
                    marginTop: '24px'
                }}
            >
                {/* Part 1: Top Left */}

                {orders.length !== 0 ? (
                    <OrdersDetailsComponent orders={orders} changeStatusColor={changeStatusColor} />
                ) : (
                    <NoOrder />
                )}
                {/* Part 2: Top Right */}
            </Box>


        </Box>
    )
}

export default OrderHistory