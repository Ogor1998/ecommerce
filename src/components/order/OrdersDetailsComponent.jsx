import React from 'react'
import { changeTolocalCurrency } from '../../utils/changeTolocalCurrency'
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Box, Typography, Avatar, Divider, Paper } from '@mui/material'
import { formatTime } from '../../utils/formatTime';
import { formatPrice } from '../../utils/formatPrice';
import { Link as RouterLink } from 'react-router-dom';

const OrdersDetailsComponent = ({ orders, changeStatusColor }) => {
    return (
        <>
            {
                orders.map(order => (

                    <Paper elevation={4} sx={{ borderRadius: '12px' }}>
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
                                {/* <Button variant='contained' sx={{ fontSize: '13px' }}>View Details</Button> */}
                                <Typography component={RouterLink} to={`/orders/success/${order.paymentReference}`} sx={{ fontSize: '13px', textDecoration: 'underline' }} >View Details</Typography>
                            </Box>

                        </Box>
                        <Divider />

                        <Box sx={{ maxHeight: '112px', backgroundColor: '#F9FAFB', padding: '24px 16px', overflow: 'auto' }}>
                            {order.items.map(item => (

                                <Box key={item._id} sx={{ display: 'flex', gap: '13px', alignItems: 'center' }}>
                                    <Avatar src={item.image} variant='rounded' sx={{ height: '70px', width: '70px', objectFit: 'contain' }} />
                                    <Box sx={{ marginRight: 'auto' }}>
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
                                            textAlign: 'center', borderRadius: '15px',
                                        }}>{item.product.category}</Typography>
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                        {/* Bottom: Accordion spanning both columns */}
                        <Box sx={{ padding: '24px 16px' }}>
                            <Accordion>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                    <Typography>Accordion Title</Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Typography>Accordion content goes here.</Typography>
                                </AccordionDetails>
                            </Accordion>
                        </Box>

                    </Paper>

                ))
            }</>
    )
}

export default OrdersDetailsComponent