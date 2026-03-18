<template>
  <div class="main-container">
    <div class="left-panel" :style="panelStyle">
      <div v-if="kjlUrls.length === 1" class="kjl-single-container">
        <div class="kjl-controls">
          <el-button size="small" @click="showKjlDialog = true">更换渲染图</el-button>
          <el-button size="small" type="primary" @click="addKjlView" :disabled="kjlUrls.length >= 2">增加</el-button>
        </div>
        <iframe :src="kjlUrls[0]" frameborder="0" class="kjl-iframe"></iframe>
      </div>
      <div v-else-if="kjlUrls.length === 2" class="kjl-double-container">
        <div class="kjl-top" :style="{ height: topHeight + '%' }">
          <div class="kjl-controls">
            <el-button size="small" @click="showKjlDialog = true; currentKjlIndex = 0">更换渲染图</el-button>
          </div>
          <iframe :src="kjlUrls[0]" frameborder="0" class="kjl-iframe"></iframe>
        </div>
        <div class="vertical-resizer" @mousedown="startVerticalDrag"></div>
        <div class="kjl-bottom" :style="{ height: 100 - topHeight + '%' }">
          <div class="kjl-controls">
            <el-button size="small" @click="showKjlDialog = true; currentKjlIndex = 1">更换渲染图</el-button>
            <el-button size="small" type="danger" @click="removeKjlView">移除</el-button>
          </div>
          <iframe :src="kjlUrls[1]" frameborder="0" class="kjl-iframe"></iframe>
        </div>
      </div>
    </div>

    <div class="resizer" @mousedown="startDrag"></div>

    <div class="right-panel">
      <el-card>
        <template #header>
          <div class="card-header">
            <div class="header-left">
              <el-input v-model="searchQuery" placeholder="搜索..." style="width: 140px; margin-right: 5px" clearable />
              <el-button type="primary" @click="showAddDialog = true">添加</el-button>
            </div>
            <div class="header-right">
              <el-button type="danger" size="small" plain @click="handleLogout">退出</el-button>
            </div>
          </div>
        </template>

        <!-- 酷家乐链接输入对话框 -->
        <el-dialog v-model="showKjlDialog" title="输入酷家乐分享链接" width="500px">
          <el-form :model="kjlForm" label-width="80px">
            <el-form-item label="分享链接">
              <el-input v-model="kjlForm.url" placeholder="请输入酷家乐分享链接" />
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="showKjlDialog = false">取消</el-button>
            <el-button type="primary" @click="saveKjlUrl">确定</el-button>
          </template>
        </el-dialog>

        <div class="filter-controls">
          <div class="filter-item">
            <span class="label">房间：</span>
            <el-radio-group v-model="filterRoom" size="small">
              <el-radio-button v-for="r in rooms" :key="r" :label="r">{{ r }}</el-radio-button>
            </el-radio-group>
          </div>
          <div class="filter-item" style="margin-top: 10px;">
            <span class="label">类型：</span>
            <el-select v-model="filterType" size="small" style="width: 110px">
              <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
            </el-select>
          </div>
        </div>

        <el-table :data="filteredProducts" border style="margin-top: 15px; width: 100%">
          <el-table-column prop="name" label="名称" min-width="150" show-overflow-tooltip />

          <el-table-column prop="room" label="房间" width="80" align="center" />

          <el-table-column label="价格" width="100" align="center">
            <template #default="scope">￥{{ scope.row.price }}</template>
          </el-table-column>

          <el-table-column label="平台" width="80" align="center">
            <template #default="scope">
              <el-tag :type="scope.row.platform === '京东' ? 'danger' : 'warning'">
                {{ scope.row.platform || '手动' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="120" align="center">
            <template #default="scope">
              <el-button size="small" type="primary" link @click="openProduct(scope.row.url)">购买</el-button>
              <el-button size="small" type="danger" link @click="deleteItem(scope.row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="summary">
          <h3 style="font-size: 16px;">总计: <span class="price-text">￥{{ totalBudget }}</span></h3>
        </div>
      </el-card>

      <el-dialog v-model="showAddDialog" title="新增家具家电" :width="isMobile ? '90%' : '400px'">
        <el-form :model="newProduct" label-width="60px">
          <el-form-item label="名称">
            <el-input v-model="newProduct.name" />
          </el-form-item>
          <el-form-item label="房间">
            <el-select v-model="newProduct.room" style="width: 100%">
              <el-option v-for="r in rooms.slice(1)" :key="r" :label="r" :value="r" />
            </el-select>
          </el-form-item>
          <el-form-item label="分类">
            <el-select v-model="newProduct.category" style="width: 100%">
              <el-option v-for="c in categories.slice(1)" :key="c" :label="c" :value="c" />
            </el-select>
          </el-form-item>
          <el-form-item label="单价">
            <el-input-number v-model="newProduct.price" :min="0" style="width: 100%" />
          </el-form-item>
          <el-form-item label="链接">
            <el-input v-model="newProduct.url" placeholder="http://" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="showAddDialog = false">取消</el-button>
          <el-button type="primary" @click="handleAdd">确认添加</el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, watch, onMounted, onUnmounted } from 'vue';
import axios from 'axios';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';

const router = useRouter();
const API_BASE = import.meta.env.VITE_API_BASE_URL;

// 基础状态
const leftWidth = ref(600);
const isMobile = ref(false);
const searchQuery = ref('');
const filterRoom = ref('全部');
const filterType = ref('全部');
const showAddDialog = ref(false);

// 酷家乐相关状态
const kjlUrls = ref([]);
const showKjlDialog = ref(false);
const currentKjlIndex = ref(0);
const topHeight = ref(50);
const kjlForm = reactive({ url: '' });

const rooms = ['全部', '客厅', '主卧', '次卧', '餐厅', '厨房', '卫生间', '阳台'];
const categories = ['全部', '灯', '电视机', '饮水机', '插座', '开关', '柜子', '电器', '卫浴', '桌椅'];
const products = ref([]);

const newProduct = reactive({
  name: '',
  room: '客厅',
  category: '灯',
  platform: '手动', // 初始值
  price: 0,
  url: ''
});

// 动态计算面板样式
const panelStyle = computed(() => {
  if (isMobile.value) {
    return { width: '100%', height: '40vh' }; // 手机端固定高度，宽度满屏
  }
  return { width: leftWidth.value + 'px', height: '100%' };
});

// 检测是否为移动端
const checkMobile = () => {
  isMobile.value = window.innerWidth <= 768;
};

const handleLogout = () => {
  ElMessageBox.confirm('确定要退出系统吗？', '提示', { type: 'info' }).then(() => {
    localStorage.removeItem('token');
    ElMessage.success('已安全退出');
    router.push('/login');
  });
};

const fetchProducts = async () => {
  try {
    const token = localStorage.getItem('token');
    const res = await axios.get(`${API_BASE}/products`, {
      headers: { 'Authorization': token }
    });
    products.value = res.data;
  } catch (error) {
    console.error('获取失败', error);
  }
};

const handleAdd = async () => {
  if (!newProduct.name) return ElMessage.warning('请输入商品名称');
  try {
    const token = localStorage.getItem('token');
    await axios.post(`${API_BASE}/products`, newProduct, {
      headers: { 'Authorization': token }
    });
    ElMessage.success('添加成功');
    showAddDialog.value = false;
    Object.assign(newProduct, { name: '', price: 0, url: '' });
    fetchProducts();
  } catch (error) {
    ElMessage.error('保存失败');
  }
};

const deleteItem = (id) => {
  ElMessageBox.confirm('确定删除？', '提示', { type: 'warning' }).then(async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE}/products/${id}`, {
        headers: { 'Authorization': token }
      });
      fetchProducts();
    } catch (error) {
      ElMessage.error('删除失败');
    }
  });
};

const openProduct = (rawUrl) => {
  if (!rawUrl) return ElMessage.warning('无链接');

  // --- 核心：正则提取纯净 URL ---
  // 该正则会过滤掉中文、空格、文案，只保留 http(s) 开头的合法网址
  const urlMatch = rawUrl.match(/https?:\/\/[^\s\u4e00-\u9fa5]+/);
  const cleanUrl = urlMatch ? urlMatch[0] : rawUrl;

  const userAgent = navigator.userAgent;
  const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(userAgent);

  if (isMobileDevice) {
    // 手机端跳转逻辑 (优化了京东跳转参数为 'm' 以提高兼容性)
    if (cleanUrl.includes('jd.com') || cleanUrl.includes('3.cn')) {
      const encodedUrl = encodeURIComponent(cleanUrl);
      window.location.href = `openapp.jdmobile://virtual?params={"category":"jump","des":"m","url":"${encodedUrl}"}`;
    } else if (cleanUrl.includes('taobao.com') || cleanUrl.includes('tmall.com') || cleanUrl.includes('tb.cn')) {
      window.location.href = cleanUrl.replace(/^https?:\/\//, 'taobao://');
    } else {
      window.location.href = cleanUrl;
    }
  } else {
    // PC 端跳转逻辑
    let pcUrl = cleanUrl;
    
    // 处理京东链接
    if (pcUrl.includes('jd.com') || pcUrl.includes('3.cn')) {
      // 从手机端链接提取商品ID
      const productIdMatch = pcUrl.match(/product\/(\d+)\.html/);
      if (productIdMatch) {
        const productId = productIdMatch[1];
        // 构建PC端链接
        pcUrl = `https://item.jd.com/${productId}.html`;
      } else if (pcUrl.includes('3.cn')) {
        // 对于京东短链接，保持原样打开，让京东自己处理重定向
        // 京东会根据用户代理自动选择PC端或移动端页面
      } else {
        // 其他京东链接，替换为PC端域名
        pcUrl = pcUrl.replace('item.m.jd.com', 'item.jd.com');
        pcUrl = pcUrl.replace('mobile.jd.com', 'www.jd.com');
      }
    }
    
    window.open(pcUrl, '_blank');
  }
};

let timer = null;
// 酷家乐相关方法
const checkKjlUrl = () => {
  const savedKjlUrls = localStorage.getItem('kjlUrls');
  if (savedKjlUrls) {
    kjlUrls.value = JSON.parse(savedKjlUrls);
  } else {
    // 首次登录，显示酷家乐链接输入对话框
    showKjlDialog.value = true;
  }
};

const saveKjlUrl = () => {
  if (!kjlForm.url) {
    return ElMessage.warning('请输入酷家乐分享链接');
  }
  
  // 提取酷家乐的设计ID
  const designIdMatch = kjlForm.url.match(/designid=([^&]+)/);
  
  if (designIdMatch) {
    const designId = designIdMatch[1];
    const kjlUrl = `https://www.kujiale.com/pub/bim/tool-page/pure-design-viewer?designid=${designId}`;
    
    // 简化逻辑：直接根据currentKjlIndex操作
    if (currentKjlIndex.value === 0) {
      if (kjlUrls.value.length === 0) {
        kjlUrls.value.push(kjlUrl);
      } else {
        kjlUrls.value[0] = kjlUrl;
      }
    } else if (currentKjlIndex.value === 1) {
      if (kjlUrls.value.length < 2) {
        kjlUrls.value.push(kjlUrl);
      } else {
        kjlUrls.value[1] = kjlUrl;
      }
    }
    localStorage.setItem('kjlUrls', JSON.stringify(kjlUrls.value));
    ElMessage.success('链接保存成功！kjlUrls长度：' + kjlUrls.value.length);
    showKjlDialog.value = false;
    kjlForm.url = '';
  } else {
    ElMessage.error('请输入有效的酷家乐分享链接');
  }
};

const addKjlView = () => {
  
  if (kjlUrls.value.length < 2) {
    currentKjlIndex.value = 1;
    showKjlDialog.value = true;
  } else {
  }
};

const removeKjlView = () => {
  if (kjlUrls.value.length === 2) {
    kjlUrls.value.pop();
    localStorage.setItem('kjlUrls', JSON.stringify(kjlUrls.value));
  }
};

const startVerticalDrag = (e) => {
  e.preventDefault();
  const startY = e.clientY;
  const startHeight = topHeight.value;
  
  const onMouseMove = (ev) => {
    const deltaY = ev.clientY - startY;
    const containerHeight = ev.currentTarget.parentElement.offsetHeight;
    const newHeight = startHeight + (deltaY / containerHeight) * 100;
    
    if (newHeight > 20 && newHeight < 80) {
      topHeight.value = newHeight;
    }
  };
  
  const onMouseUp = () => {
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
    document.body.style.pointerEvents = 'auto';
  };
  
  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', onMouseUp);
  document.body.style.pointerEvents = 'none';
};

onMounted(() => {
  checkMobile();
  window.addEventListener('resize', checkMobile);
  fetchProducts();
  timer = setInterval(fetchProducts, 5000);
  checkKjlUrl();
});

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile);
  if (timer) clearInterval(timer);
});

const filteredProducts = computed(() => {
  return products.value.filter(item => {
    const matchSearch = item.name.includes(searchQuery.value);
    const matchRoom = filterRoom.value === '全部' || item.room === filterRoom.value;
    const matchType = filterType.value === '全部' || item.category === filterType.value;
    return matchSearch && matchRoom && matchType;
  });
});

const totalBudget = computed(() => {
  return filteredProducts.value.reduce((sum, item) => sum + Number(item.price), 0);
});

const startDrag = (e) => {
  if (isMobile.value) return; // 手机端禁用拖拽
  e.preventDefault();
  const onMouseMove = (ev) => {
    if (ev.clientX > 200 && ev.clientX < window.innerWidth - 200) {
      leftWidth.value = ev.clientX;
    }
  };
  const onMouseUp = () => {
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
    document.body.style.pointerEvents = 'auto';
  };
  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', onMouseUp);
  document.body.style.pointerEvents = 'none';
};

watch(() => newProduct.url, async (newUrl) => {
  if (newUrl.includes('jd.com')) {
    newProduct.platform = '京东';
  } else if (newUrl.includes('taobao.com') || newUrl.includes('tmall.com')) {
    newProduct.platform = '淘宝';
  } else {
    newProduct.platform = '手动';
  }
  
  // 自动获取商品名称
  if (newUrl) {
    try {
      const res = await axios.get(`${API_BASE}/get-product-info`, {
        params: { url: newUrl }
      });
      if (res.data.code === 200 && res.data.name && !newProduct.name) {
        newProduct.name = res.data.name;
      }
    } catch (error) {
      console.error('获取商品信息失败:', error);
    }
  }
});
</script>

<style scoped>
.main-container {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f7fa;
}

.left-panel {
  background: #000;
  flex-shrink: 0;
  position: relative;
}

.kjl-single-container {
  width: 100%;
  height: 100%;
  position: relative;
}

.kjl-double-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.kjl-top {
  position: relative;
  overflow: hidden;
}

.kjl-bottom {
  position: relative;
  overflow: hidden;
}

.kjl-controls {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 10;
  display: flex;
  gap: 5px;
  background: rgba(255, 255, 255, 0.8);
  padding: 5px;
  border-radius: 4px;
}

.kjl-iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.resizer {
  width: 6px;
  cursor: col-resize;
  background: #ebeef5;
  border-left: 1px solid #dcdfe6;
  transition: background 0.3s;
}

.resizer:hover {
  background: #409eff;
}

.vertical-resizer {
  height: 6px;
  cursor: row-resize;
  background: #ebeef5;
  border-top: 1px solid #dcdfe6;
  transition: background 0.3s;
}

.vertical-resizer:hover {
  background: #409eff;
}

.right-panel {
  flex: 1;
  height: 100%;
  padding: 15px;
  overflow-y: auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-controls {
  padding: 10px;
  background: #fdfdfd;
  border-radius: 4px;
}

.label {
  font-size: 13px;
  color: #606266;
  font-weight: bold;
}

.price-text {
  color: #f56c6c;
  font-weight: bold;
}

.summary {
  margin-top: 15px;
  text-align: right;
}

/* 手机端样式适配 */
@media (max-width: 768px) {
  .main-container {
    flex-direction: column; /* 改为上下布局 */
    overflow-y: auto;
  }

  .resizer {
    display: none; /* 隐藏拖拽条 */
  }

  .right-panel {
    padding: 10px;
    height: auto; /* 高度撑开，允许页面滚动 */
    overflow-y: visible;
  }

  .card-header {
    flex-wrap: wrap;
    gap: 8px;
  }

  .header-left {
    display: flex;
    justify-content: space-between;
    width: 100%;
  }

  /* 缩小表格内的内边距 */
  :deep(.el-table .cell) {
    padding: 0 4px;
    font-size: 12px;
  }
}
</style>