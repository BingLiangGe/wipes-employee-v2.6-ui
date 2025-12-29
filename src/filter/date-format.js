import Vue from 'vue';
import dayjs from 'dayjs';

Vue.filter('dateF', (date, format)=>{
    return dayjs(date).format(format || 'YYYY-MM-DD HH:mm:ss')
})

Vue.filter('timeF', (date)=>{
    const now = new Date().getTime();
    const nowDays = dayjs(new Date());
    const dateNum = new Date(date).getTime();
    const dateJs = dayjs(date);
    if(now - dateNum < 60 * 1000){
        return ((now -dateNum) / 1000) + 's以前';
    }else if(nowDays.year() != dateJs.year()){ //去年以前
        return dateJs.format('YYYY/MM/DD');
    }else if(now - dateNum > 24 * 60 * 60 * 1000){//超过24小时
        return dateJs.format('MM/DD HH:mm')
    }else if(nowDays.date() != dateJs.date()){
        return dateJs.format('昨天 HH:mm');
    }else{
        return dateJs.format('HH:mm');
    }

})