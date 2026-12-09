import { createFileRoute } from '@tanstack/react-router';
import { AuthScreen } from '@/components/attendix/AuthScreen';
export const Route=createFileRoute('/')({head:()=>({meta:[{title:'Attendix — Ta’lim boshqaruvi'},{name:'description',content:'Maktab va o‘quv markazlari uchun davomat, baholar, jadval va moliya boshqaruvi.'},{property:'og:title',content:'Attendix — Ta’lim boshqaruvi'},{property:'og:description',content:'Ta’lim markazingiz uchun yagona boshqaruv maydoni.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:AuthScreen});
