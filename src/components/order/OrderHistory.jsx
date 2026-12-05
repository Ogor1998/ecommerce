import React, { useEffect, useState } from 'react'
import { Box, Typography, InputBase, Tabs, Tab, Button, Avatar, Divider, Paper, tableSortLabelClasses } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search';
import { useSearchParams } from 'react-router-dom';
import { userOrders } from '../../api/orders';
import NoOrder from './NoOrder';
import OrdersDetailsComponent from './OrdersDetailsComponent';
import { changeStatusColor } from '../../utils/changeStatusColor';



const OrderHistory = () => {
    const [orders, setOrders] = useState([])
    const [searchParams, setSearchParams] = useSearchParams();
    const status = searchParams.get('status') || 'all';
    const q = searchParams.get('q') || ''
    const [searchQuery, setSearchQuery] = useState(q);
    const [loading, setloading] = useState(false)
    const [total, setTotal] = useState(0)
    // const [searchInput, setSearchInput] = useState(q)
    // console.log(searchQuery)
    const PAGE_SIZE = 5
    const page = Number(searchParams.get('page')) || 1
    const [totalPages, setTotalPages] = useState(1)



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
        const t = setTimeout(() => {
            if (searchQuery !== q) updateParams({ q: searchQuery })
        }, 400)
        return () => clearTimeout(t)
    }, [searchQuery])


    useEffect(() => {
        const fetchData = async () => {
            setloading(true)
            try {
                const res = await userOrders({
                    params: {
                        q: q || undefined,
                        status: status !== 'all' ? status : undefined,
                        page,
                        limit: PAGE_SIZE,
                    }
                })
                console.log(res.data.orders)
                setOrders(res.data.orders)
                setTotal(res.data.total ?? res.data.orders.length)
                setTotalPages(res.data.totalPages ?? 1)
            } catch (err) {
                console.log(err?.response?.data?.message)
            } finally {
                setloading(false)
            }
        }
        fetchData()
    }, [page, q, status])


    return (
        <Box sx={{ width: '1040px', height: '1432px' }}>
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
                    // component="form"
                    // onSubmit={handleSearchSubmit}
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
                        placeholder="Search by order # or item..."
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
                    <OrdersDetailsComponent
                        orders={orders}
                        changeStatusColor={changeStatusColor}
                        loading={loading}
                        totalPages={totalPages}
                        page={page}
                        total={total}
                        updateParams={updateParams}
                    />
                ) : (
                    <NoOrder />
                )}
                {/* Part 2: Top Right */}
            </Box>
        </Box>
    )
}

export default OrderHistory