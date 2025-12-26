<template> 
	<view class="container">
		<view class="detail-box" v-if="detailData">
            <view class="item">
                <view class="label">
                稽查号：
                </view>
                <view class="value">
                    {{ detailData.inspectNo || '-' }}
                </view>
            </view>
            <view class="item">
                <view class="label">
                稽查人员：
                </view>
                <view class="value">
                    {{ detailData.inspector || '-' }}
                </view>
            </view>
            <view class="item">
                <view class="label">
                执行时间：
                </view>
                <view class="value">
                    {{ formatTime(detailData.createTime) }}
                </view>
            </view>
            <view class="item">
                <view class="label">
                稽查地点：
                </view>
                <view class="value">
                    {{ detailData.inspectionLocation || '-' }}
                </view>
            </view>
            <view class="item">
                <view class="label">
                地点类型：
                </view>
                <view class="tag">
                    {{ detailData.inspectionPointType || '-' }}
                </view>
            </view>
        </view>
        <view class="detail-box static">
            <view class="echart-box">
                <qiunDataCharts type="column" :opts="opts" :chartData="chartData" />
            </view>
            <view class="total-box">
                <view class="total-item">
                    <view class="total-label"> 
                        <view class="icon1"></view>
                        <view class="label-text">正品</view>
                    </view>
                    <view class="total-value">{{ detailData?.zhengCount || 0 }}</view>
                </view>
                <view class="total-item">
                    <view class="total-label">
                        <view class="icon2"></view>
                        <view class="label-text">假货</view>
                    </view>
                    <view class="total-value">{{ detailData?.jiaCount || 0 }}</view>
                </view>
                <view class="total-item">
                    <view class="total-label">
                        <view class="icon3"></view>
                        <view class="label-text">流货</view>
                    </view>
                    <view class="total-value">{{ detailData?.liuCount || 0 }}</view>
                </view>
            </view>
            <view class="footer">
                总计{{ detailData?.totalCount || 0 }}个产品，假货{{ detailData?.jiaCount || 0 }}个，流货{{ detailData?.liuCount || 0 }}个
            </view>

        </view>

        <view class="list-box" v-if="detailData">
            <!-- 假货清单 -->
            <view class="item-box" v-if="detailData.jiaSqs && detailData.jiaSqs.length > 0">
                <view class="title">假货清单（{{ detailData.jiaSqs.length }}）</view>
                <view class="list-item" v-for="(qrCode, index) in detailData.jiaSqs" :key="index">
                    <view>
                        <view class="label">二维码内容</view>
                        <view class="value">{{ qrCode }}</view>
                    </view>
                    <view class="tag">假货</view>
                </view>
            </view>
            
            <!-- 流货清单 -->
            <view 
                class="item-box" 
                v-for="(liuHuoItem, index) in liuHuoList" 
                :key="index"
            >
                <view class="title" :class="liuHuoItem.titleClass">
                    {{ liuHuoItem.title }}（{{ liuHuoItem.inspectCount }}）
                </view>
                <view 
                    class="list-item" 
                    v-for="(detail, detailIndex) in liuHuoItem.details" 
                    :key="detailIndex"
                    @click="gotoRetrospect(detail.qrCode)"
                >
                    <view>
                        <view class="label">{{ detail.product }}</view>
                        <view class="value">批号：{{ detail.bachNo }}</view>
                    </view>
                    <view class="tag" :class="liuHuoItem.tagClass">{{ liuHuoItem.inspectName }}</view>
                </view>
            </view>
        </view>

        
	</view>
</template>

<script lang="ts" setup>
  import { ref, computed } from 'vue';
  import qiunDataCharts from '@/components/cus-selects-fan/qiun-data-charts/components/qiun-data-charts/qiun-data-charts.vue';
  import { onLoad } from '@dcloudio/uni-app';
  import businessApi from '@/api/business';
  
  type InspectionLiuHuoDetail = {
    inspectName: string;
    inspectCount: number;
    details: Array<{
      bachNo: string;
      imei: string;
      product: string;
      qrCode: string;
      sku: string;
    }>;
  };

  interface InspectionDetail {
    createTime: string;
    inspectNo: string;
    inspectionLiuHuoDetailsVos: InspectionLiuHuoDetail[];
    inspectionLocation: string;
    inspectionPointType: string;
    inspector: string;
    jiaCount: number;
    jiaSqs: any[];
    liuCount: number;
    totalCount: number;
    zhengCount: number;
  }


  onLoad((options:any)=>{
    const { id } = options;
    if(id){
        getDetailData(id);
    }
  });


  const gotoRetrospect = (qrCode:string)=>{
    uni.navigateTo({
      url: `/pages/detail/retrospect?qrCode=${qrCode}`
    });
  };

  const detailData = ref<InspectionDetail>()
  
  const getDetailData = (id:string)=>{
    businessApi.getInspectionDetail({ id }).then((res:any)=>{
      if(res.success && res.data){
        detailData.value = res.data;
        // 更新图表数据
        updateChartData();
      }
    });
  };

  // 格式化时间
  const formatTime = (timeStr: string) => {
    if(!timeStr) return '-';
    const date = new Date(timeStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  };

  // 更新图表数据
  const updateChartData = () => {
    if(detailData.value){
      chartData.value = {
        categories: [""],
        activeBgColor:'#fff',
        series: [
          {
            name: "正品",
            data: [detailData.value.zhengCount || 0]
          },
          {
            name: "假货",
            data: [detailData.value.jiaCount || 0]
          },
          {
            name: "流货",
            data: [detailData.value.liuCount || 0]
          },
        ]
      };
    }
  };

  // 处理流货列表数据
  const liuHuoList = computed(() => {
    if(!detailData.value || !detailData.value.inspectionLiuHuoDetailsVos) {
      return [];
    }
    return detailData.value.inspectionLiuHuoDetailsVos.map(item => {
      let titleClass = '';
      let tagClass = '';
      
      if(item.inspectName === '跨大区群' || item.inspectName.includes('跨大区')){
        titleClass = 'blue';
        tagClass = 'b-tag';
      } else if(item.inspectName === '跨渠道' || item.inspectName.includes('跨渠道')){
        titleClass = 'green';
        tagClass = 'g-tag';
      }
      
      return {
        title: item.inspectName + '流货清单',
        inspectName: item.inspectName,
        inspectCount: item.inspectCount,
        details: item.details || [],
        titleClass,
        tagClass
      };
    });
  });

  const opts ={
        color: ["#522870","#EF4444","#626164"],
        enableScroll: false,
        dataLabel: false,
        extra: {
            column: {
                type: "group",
                width: 80,
                seriesGap:20,
                activeBgColor:'#fff',
            },
          tooltip:{
            showBox:false,
            showArrow:false,
          }
        },
        legend:{
            // fontColor:'#333'
            show:false,
        },
        yAxis:{
            disabled:true,
            disableGrid:true,
        },
        xAxis:{
            disabled:true,
        },
      }
  const chartData = ref({
            categories: [""],
            activeBgColor:'#fff',
            series: [
              {
                name: "正品",
                data: [0]
              },
              {
                name: "假货",
                data: [0]
              },
              {
                name: "流货",
                data: [0]
              },
            ]
          })

</script>
            

<style lang="scss" scoped>
.container {
	width: 710rpx;
    padding: 20rpx;
	min-height: 100vh;
	background-color: #f5f5f5;
    padding-bottom: 80rpx;
}

.detail-box {
    width: 650rpx;
    min-height: 360rpx;
    background-color: #fff;
    border-radius: 20rpx;
    padding: 20rpx 30rpx;
    box-shadow: 0 0 10rpx 0 rgba(0, 0, 0, 0.1);
    .item{
        display: flex;
        align-items: center;
        
        margin-bottom: 30rpx;
        .label{
            font-size: 28rpx;
            color: #7D8390;
            width: 180rpx;
            flex-shrink: 0;
        }
        .value{
            font-size: 28rpx;
            color: #333;
            flex: 1;
            min-width: 0;
            word-break: break-all;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .tag{
            font-size: 28rpx;
            color: #fff;
            background-color: #522870;
            padding: 10rpx 20rpx;
            border-radius: 40rpx;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 200rpx;
        }


    }
}



.static{
    margin: 20rpx 0;
    height: 640rpx;
    .echart-box{
        width: 100%;
        height: 400rpx;
        background-color: #fff;
        border-radius: 10rpx;
        margin-bottom: 20rpx;
    }
    .total-box{
    display: flex;
    align-items: center;
    .total-item{
        flex: 1;
        height: 100rpx;
        text-align: center;
        line-height: 2;
        .total-label{
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 20rpx;
            .label-text{
                font-size: 24rpx;
                color: #7D8390;
                position: relative;
            }

            .icon1,.icon2,.icon3{
                width: 20rpx;
                height: 20rpx;
                border-radius: 50%;
                background-color: #522870;
            }

            .icon2{
                background-color: #EF4444;
            }
            .icon3{
                background-color: #626164;
            }

        }
        .total-value{
            font-size: 32rpx;
            color: #333;
            font-weight: 600;
        }


    }


    
}
    .footer{
        font-size: 24rpx;
        background-color: #F3F4F6;
        color: #333;
        padding: 20rpx 20rpx;
        border-radius: 10rpx;
        margin-top: 30rpx;
        padding-left: 60rpx;
        position: relative;
        word-break: break-all;
        line-height: 1.6;
        &::before{
            content: '';
            position: absolute;
            left: 20rpx;
            top: 50%;
            width: 20rpx;
            height: 20rpx;
            margin-top: -10rpx;
            background-color: #22C55E;
            border-radius: 50%;

        }
    }
}

.list-box{
    width: 710rpx;
    border-radius: 20rpx;
    background-color: #fff;
    // padding: 20rpx 0rpx;
    .item-box{
        .title{
            font-size: 28rpx;
            color: #EF4444;
            font-weight: 600;
            padding: 20rpx 30rpx;
            background-color: #F9FAFB;
            word-break: break-all;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .blue{
            color: #3B82F6;
        }
        .green{
            color: #06B6D4;
        }
        .title:first-child{
            border-top-left-radius: 20rpx;
            border-top-right-radius: 20rpx;
        }
        .title:last-child{
            border-bottom-left-radius: 20rpx;
            border-bottom-right-radius: 20rpx;
        }
        .list-item{
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20rpx 30rpx;
            border-bottom: 4rpx solid #F9FAFB;
            gap: 20rpx;
            &:last-child{
                border-bottom: none;
            }
            > view:first-child {
                flex: 1;
                min-width: 0;
            }
            .tag{
                font-size: 24rpx;
                color: #BC2424;
                background-color: #FEE2E2;
                padding: 8rpx 16rpx;
                border-radius: 20rpx;
                white-space: nowrap;
                flex-shrink: 0;
            }
            .b-tag{
                background-color: #DBEAFE;
                color: #6488E6;
            }
            .g-tag{
                background-color: #A5F3FC;
                color: #11B9D7;
            }
            .label{
                font-size: 28rpx;
                color: #333;
                margin-bottom: 10rpx;
            }
            .value{
                font-size: 28rpx;
                color: #7D8390;
                word-break: break-all;
                overflow: hidden;
                text-overflow: ellipsis;
                display: -webkit-box;
                -webkit-line-clamp: 2;
                line-clamp: 2;
                -webkit-box-orient: vertical;
            }
        }   
    }
}


</style>