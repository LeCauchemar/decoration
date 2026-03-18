const axios = require('axios');

// 测试天猫链接
const url = 'https://detail.tmall.com/item.htm?from=cart&id=976485723508&mi_id=0000_CxgC1pMLvZzfhuLdHOoPbM55ndaq6ogKeaso6kAWo0&skuId=5931549028535&spm=a1z0d.6639537%2F202410.item.d976485723508.719674848dX5Ve&upStreamPrice=1352';

async function testTmall() {
    try {
        const response = await axios.get('http://localhost:3000/api/get-product-info', {
            params: { url }
        });
        console.log('API响应:', response.data);
    } catch (error) {
        console.error('测试失败:', error.message);
    }
}

testTmall();