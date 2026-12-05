import React from 'react'
import { changeTolocalCurrency } from '../../utils/changeTolocalCurrency'
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Box, Typography, Avatar, Divider, Paper, Button, Pagination } from '@mui/material'
import { formatTime } from '../../utils/formatTime';
import { formatPrice } from '../../utils/formatPrice';
import { Link as RouterLink } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { Step, StepLabel, Stepper } from '@mui/material';


const statuses = ['Order Placed', 'Processing', 'Shipped', 'Delivered'];


const OrdersDetailsComponent = ({ orders, changeStatusColor, activeStep = 1, failedStep = null,
    updateParams,
    loading,
    page,
    totalPages,
    total
}) => {
    const { addToCart } = useCart()

    const orderInfo = orders.find(item => item.shippingAddress)
    console.log(orderInfo.lineOne)
    return (
        <>
            {
                orders.map(order => (

                    <Paper elevation={4} key={order._id} sx={{ borderRadius: '12px' }}>
                        <Box sx={{ backgroundColor: '#F9FAFB', padding: '16px 24px', display: 'flex' }}>

                            <Box sx={{ marginRight: 'auto', display: 'flex', gap: '48px' }}>
                                <Box>
                                    <Typography variant="body1" color="initial" sx={{ fontSize: '11px', textTransform: 'uppercase' }}>
                                        Order Placed
                                    </Typography>
                                    <Typography variant="body1" color="initial" sx={{ fontSize: '14px' }}>
                                        {formatTime(order?.createdAt)}
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography variant="body1" color="initial" sx={{ fontSize: '11px', textTransform: 'uppercase' }}>
                                        Total
                                    </Typography>
                                    <Typography variant="body1" color="initial" sx={{ fontSize: '14px' }}>
                                        {formatPrice(order.totalAmount)}
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography variant="body1" color="initial" sx={{ fontSize: '11px', textTransform: 'uppercase' }}>
                                        Status
                                    </Typography>
                                    <Typography variant="body1" sx={changeStatusColor(order.status)}>
                                        {order.status}
                                    </Typography>
                                </Box>
                            </Box>

                            <Box sx={{ display: 'flex', flexDirection: 'column', textAlign: 'right' }}>
                                <Typography variant="body1" sx={{ fontSize: '11px' }} color="initial">Order #</Typography>
                                <Typography variant="body1" sx={{ fontSize: '15px' }} color="initial">{order.paymentReference}</Typography>
                                <Typography component={RouterLink} to={`/orders/success?reference=${order.paymentReference}`} sx={{ fontSize: '13px', textDecoration: 'underline' }} >View Details</Typography>
                            </Box>

                        </Box>
                        <Divider />

                        <Box sx={{ maxHeight: '112px', padding: '24px 16px', overflow: 'auto', gap: '16px' }}>
                            {order.items.map(item => (

                                <>
                                    <Box key={item._id} sx={{ display: 'flex', gap: '13px', alignItems: 'center', my: 2 }}>
                                        <Avatar src={item.image} variant='rounded' sx={{ height: '70px', width: '70px', objectFit: 'contain' }} />
                                        <Box sx={{ marginRight: 'auto', textTransform: 'capitalize' }}>
                                            <Typography variant="body1" sx={{ fontSize: '14px', }} color="initial">
                                                {item.name}
                                            </Typography>
                                            <Typography variant="body1" sx={{ fontSize: '13px', color: '#6B7280' }} color="initial">
                                                Qty  {item.quantity}
                                            </Typography>
                                            <Typography variant="body1" color="initial" sx={{ fontSize: '14px' }}> {changeTolocalCurrency(item.price * item.quantity)}</Typography>

                                            <Typography sx={{
                                                color: '#6B7280',
                                                backgroundColor: '#F3F4F6',
                                                borderRadius: '15px',
                                                fontSize: '12px',
                                                display: 'inline-block', // Shrinks width to fit the text
                                                px: 1.5, // Optional: adds horizontal padding so the text doesn't touch the edges
                                            }}>{item.product.category}</Typography>
                                        </Box>
                                        <Button variant="outlined" color="primary" onClick={() => addToCart(item.product._id)}>
                                            Buy Again
                                        </Button>
                                    </Box>
                                    <Divider />
                                </>
                            ))}
                        </Box>
                        {/* Bottom: Accordion spanning both columns */}
                        <Box sx={{ padding: '24px 16px' }}>

                            <Accordion>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                    <Typography sx={{ fontSize: '14px' }}>Order & Delivery Details</Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Stepper sx={{ mb: 4 }} activeStep={activeStep} alternativeLabel>
                                        {statuses.map((label, index) => {
                                            const labelProps = {};
                                            if (failedStep === index) {
                                                labelProps.error = true;
                                                labelProps.optional = <span>Action needed</span>;
                                            }
                                            return (
                                                <Step key={label} completed={index < activeStep && failedStep !== index}>
                                                    <StepLabel sx={{
                                                        '& .MuiStepIcon-root.Mui-active': {
                                                            color: 'success.main', // Green for active step
                                                        },
                                                        '& .MuiStepIcon-root.Mui-completed': {
                                                            color: '#16A34A', // Green for completed steps
                                                        },
                                                    }} {...labelProps}>{label}</StepLabel>
                                                </Step>
                                            );
                                        })}
                                    </Stepper>


                                    <Box sx={{ display: 'flex', gap: '48px' }}>
                                        <Box sx={{ width: '471px' }}>
                                            <Typography variant="body1" color="initial" sx={{ fontSize: '11px', color: ' #6B7280' }}>SHIPPING ADDRESS</Typography>
                                            <Typography variant="body1" color="initial" sx={{ fontSize: '14px' }} >Home</Typography>
                                            <Typography variant="body1" color="initial" sx={{ fontSize: '14px', color: '#111827' }}>{order.shippingAddress.lineOne}, {order.shippingAddress.lineTwo} </Typography>
                                            <Typography variant="body1" color="initial" sx={{ fontSize: '14px', color: '#111827' }}>{order.shippingAddress.city}, {order.shippingAddress.state} </Typography>
                                        </Box>
                                        <Box sx={{ width: '471px' }}>
                                            <Typography variant="body1" color="initial" sx={{ fontSize: '11px', color: ' #6B7280' }}>PAYSTACK REFERENCE</Typography>
                                        </Box>
                                    </Box>
                                </AccordionDetails>
                            </Accordion>

                        </Box>

                    </Paper>

                ))
            }
            {!loading && totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, mb: 5 }}>
                    <Pagination
                        count={totalPages}
                        page={page}
                        color="primary"
                        onChange={(e, value) => {
                            updateParams({ page: value }, false)
                            window.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                    />
                </Box>
            )}
        </>
    )
}

export default OrdersDetailsComponent