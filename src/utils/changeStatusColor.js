
export const changeStatusColor = (status) => {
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
    else if (status === 'delivered') {
        colorObj.color = '#16A34A'
        colorObj.backgroundColor = '#DCFCE7'
    }
    else if (status === 'cancelled') {
        colorObj.color = '#DC2626'
        colorObj.backgroundColor = '#FEE2E2'
    }

    return colorObj
}
