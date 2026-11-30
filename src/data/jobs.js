export const merchant = '校园生活社'
export const student = '林小满'
export const categories = ['餐饮','零售','活动','搬运','家教','问卷调查']
export const settlements = ['当天结','次日结','周结']
export const periods = ['上午','下午','晚上']
export const iso = date => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-')
export function offset(date, days) {
  const d = new Date(date+'T12:00:00'); d.setDate(d.getDate()+days); return iso(d)
}
export const weekday = date => new Date(date+'T12:00:00').getDay()
export const dayName = date => ['周日','周一','周二','周三','周四','周五','周六'][weekday(date)]
export const minutes = time => Number(time.slice(0,2))*60+Number(time.slice(3))
export const slot = time => time<'12:00'?'上午':time<'18:00'?'下午':'晚上'
const templates = [
 ['校园咖啡店店员','餐饮',merchant,0,'09:00','13:00',34,3,'南门咖啡工坊',0.3,'周结','coffee','协助点单、出杯和整理吧台，开班前提供操作指导。','提供咖啡与午餐'],
 ['周末书店理货员','零售','山页书房',1,'10:00','16:00',30,2,'东门学府街 16 号',0.6,'当天结','books','按分类整理书架、核对新书数量，细心即可。','提供工作餐及购书折扣'],
 ['校园市集签到员','活动',merchant,0,'08:30','14:30',32,4,'梧桐广场入口',0.5,'周结','market','核对摊位名单、引导入场，能耐心回答路线问题。','含午餐和遮阳用品'],
 ['烘焙坊晚班助手','餐饮','麦间面包',1,'18:00','21:00',26,2,'西门商业街',1.1,'当天结',null,'协助包装面包、清洁工作台。','提供晚餐'],
 ['文创店陈列助手','零售','纸上花园',0,'14:00','18:00',28,2,'文创街 7 号',1.4,'次日结',null,'协助陈列和包装文具。','提供茶点'],
 ['露天电影场务','活动',merchant,1,'18:00','21:30',32,3,'北区草坪',0.8,'次日结',null,'布置座椅、维持观影秩序。','提供晚餐'],
 ['书展物料搬运','搬运','纸舟会展',0,'07:30','11:30',36,3,'会展中心卸货区',2.6,'当天结',null,'两人协作，用推车搬运书箱。','提供手套和推车'],
 ['体育馆器材整理','搬运',merchant,1,'13:00','17:00',30,2,'大学城体育馆',1.2,'次日结',null,'清点并归位活动器材。','提供防护用品'],
 ['初中数学答疑','家教','松果自习室',0,'14:00','16:00',52,1,'学府路自习室',1.8,'周结',null,'熟悉初中数学，在自习室辅导习题。','提供备课材料'],
 ['英语口语陪练','家教','桥畔学习社',1,'09:00','11:00',48,1,'校友中心学习室',0.9,'次日结',null,'准备日常英语对话，引导学生开口。','提供话题卡'],
 ['校园出行问卷员','问卷调查','知行调研',0,'15:00','18:00',25,4,'地铁大学城站',2.1,'当天结',null,'征得同意后邀请行人填写匿名问卷。','提供交通补贴'],
 ['校园阅读调查员','问卷调查',merchant,-6,'09:00','12:00',27,1,'图书馆前广场',0.4,'当天结',null,'邀请读者参与匿名阅读习惯调查。','提供饮水']
]
export function initialState() {
  const today=iso(new Date()), saturday=offset(today,(6-weekday(today)+7)%7)
  const jobs=templates.map(([title,category,owner,delta,start,end,wage,capacity,place,distance,settlement,image,requirements,benefits],i)=>({
    id:'job-'+(i+1),title,category,owner,date:offset(saturday,delta),start,end,wage,capacity,place,distance,settlement,image,requirements,benefits,posted:delta<0?offset(saturday,-8):today
  }))
  return {version:1,role:'学生',jobs,prefs:{slots:[],categories:[],wage:'',distance:''},reviews:[],applications:[
    {id:'example-pending',job:'job-1',student:'周予安',school:'大学城艺术学院',status:'待确认'},
    {id:'example-done',job:'job-12',student,school:'大学城大学',status:'已完成'}
  ]}
}

