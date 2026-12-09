import { createFileRoute } from '@tanstack/react-router';
import { AuthScreen } from '@/components/attendix/AuthScreen';
export const Route=createFileRoute('/auth')({head:()=>({meta:[{title:'Attendix — Hisobga kirish'},{name:'description',content:'Attendix hisobingizga xavfsiz kirish yoki ro‘yxatdan o‘tish.'},{property:'og:title',content:'Attendix — Hisobga kirish'},{property:'og:description',content:'Shaxsiy ta’lim hisobingiz.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:AuthScreen});
