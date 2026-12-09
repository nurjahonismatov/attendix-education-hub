import {describe,it,expect} from 'vitest';import {conflicts,smsCanSend} from '@/lib/education';
describe('SMS retry safety',()=>{
 it('permits queued and failed messages below three attempts',()=>{expect(smsCanSend({status:'queued',attempts:0})).toBe(true);expect(smsCanSend({status:'failed',attempts:2})).toBe(true);});
 it('does not replay accepted, delivered or ambiguous messages',()=>{for(const status of ['submitted','delivered','unknown','demo'])expect(smsCanSend({status,attempts:0})).toBe(false);});
 it('stops after three attempts',()=>{expect(smsCanSend({status:'failed',attempts:3})).toBe(false);});
});
describe('school rules',()=>{it('blocks overlapping lessons for the same teacher',()=>{const a={weekday:1,start_time:'09:00',end_time:'10:00',group_id:'a',teacher_member_id:'t',room:''};expect(conflicts(a,{...a,group_id:'b',start_time:'09:30'})).toBe(true);expect(conflicts(a,{...a,start_time:'10:00',end_time:'11:00'})).toBe(false);});it('never resends an in-flight SMS',()=>{expect(smsCanSend({status:'sending',attempts:1})).toBe(false);});});
