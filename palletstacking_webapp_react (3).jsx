import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function PalletStackingWebApp(){
  const palletPresets={
  euro:{name:'Европаллета 1200×800',w:1200,d:800,h:1800},
  us:{name:'Американская 1219×1016 (48x40)',w:1219,d:1016,h:1800},
  uk:{name:'UK/ISO 1200×1000',w:1200,d:1000,h:1800},
  custom:{name:'Своя паллета',w:1200,d:1000,h:1800}
};
const [preset,setPreset]=useState('euro');
const [pallet,setPallet]=useState({...palletPresets.euro});
  const [box,setBox]=useState({w:400,d:300,h:200});
  const [layersPattern,setLayersPattern]=useState('interlock');
const [smartResult,setSmartResult]=useState(null);
const [palletFreightCost]=useState(95);

function runSmartOptimizer(){
 const pallets=[
 {name:'EUR 80x120',w:1200,d:800},
 {name:'US 48x40',w:1219,d:1016},
 {name:'ISO 120x100',w:1200,d:1000}
 ];
 const euroTruck={type:'Еврофура 13.6м',palletCapacity:33};
 const ranked=pallets.map(p=>{
 const a=Math.floor(p.w/box.w)*Math.floor(p.d/box.d);
 const b=Math.floor(p.w/box.d)*Math.floor(p.d/box.w);
 const perLayer=Math.max(a,b);
 const layers=Math.floor(1800/box.h);
 const total=perLayer*layers;
 const fill=(total*box.w*box.d*box.h)/(p.w*p.d*1800);
 return {...p,total,fill};
 }).sort((x,y)=>(y.total+y.fill*100)-(x.total+x.fill*100));
 const best=ranked[0];
 const palletsNeeded=Math.max(1,Math.ceil(best.total/18));
 setSmartResult({...best,truck:euroTruck,palletsNeeded,loadPercent:((palletsNeeded/euroTruck.palletCapacity)*100).toFixed(1),mode:'Сборный груз / частичная загрузка',freightPerPallet:palletFreightCost});
}

  const result=useMemo(()=>{
    const normal=Math.floor(pallet.w/box.w)*Math.floor(pallet.d/box.d);
    const rotated=Math.floor(pallet.w/box.d)*Math.floor(pallet.d/box.w);
    const best=Math.max(normal,rotated);
    const rotatedUsed=rotated>normal;
    const layers=Math.floor(pallet.h/box.h);
    const total=best*layers;
    const fill=(total*box.w*box.d*box.h)/(pallet.w*pallet.d*pallet.h);
    return {best,layers,total,rotatedUsed,fill};
  },[pallet,box]);

  const grid=useMemo(()=>{
    const bw=result.rotatedUsed?box.d:box.w;
    const bd=result.rotatedUsed?box.w:box.d;
    const nx=Math.floor(pallet.w/bw);
    const ny=Math.floor(pallet.d/bd);
    return Array.from({length:ny},(_,row)=>
      Array.from({length:nx},(_,col)=>({
        row,col,
        offset: layersPattern==='interlock' && row%2===1
      }))
    );
  },[result,pallet,box,layersPattern]);

  const setNum=(setter,key,val)=>setter(prev=>({...prev,[key]:Number(val)||0}));

  return (
    <div className='min-h-screen p-6 bg-gray-50'>
      <div className='max-w-7xl mx-auto grid md:grid-cols-3 gap-6'>

        <Card className='rounded-2xl shadow-lg'>
          <CardContent className='p-6 space-y-5'>
            <h1 className='text-3xl font-bold'>Планограмма для продукции завода KARMA</h1>
            <div className='flex items-center gap-4 mb-4 mt-3'>
              <div className='rounded-2xl border px-4 py-3 font-bold text-lg'>KARMA</div>
              <div className='rounded-2xl border px-4 py-3 font-bold text-lg'>KARMA PREMIUM</div>
            </div>
            <p className='text-sm text-gray-600'>Работает в браузере на MacBook, Windows и iPad.</p>

            <div>
              <h2 className='font-semibold mb-2'>Тип паллеты</h2>
              <div className='grid grid-cols-2 gap-2'>
                <Button variant={preset==='euro'?'default':'outline'} onClick={()=>{setPreset('euro');setPallet({...palletPresets.euro})}}>EUR 80×120</Button>
                <Button variant={preset==='us'?'default':'outline'} onClick={()=>{setPreset('us');setPallet({...palletPresets.us})}}>US 48×40</Button>
                <Button variant={preset==='uk'?'default':'outline'} onClick={()=>{setPreset('uk');setPallet({...palletPresets.uk})}}>120×100</Button>
                <Button variant={preset==='custom'?'default':'outline'} onClick={()=>setPreset('custom')}>Своя</Button>
              </div>
            </div>

            <div>
              <h2 className='font-semibold mb-2'>Паллета</h2>
              <div className='space-y-2'>
                <Input value={pallet.w} onChange={e=>setNum(setPallet,'w',e.target.value)} placeholder='Длина'/>
                <Input value={pallet.d} onChange={e=>setNum(setPallet,'d',e.target.value)} placeholder='Ширина'/>
                <Input value={pallet.h} onChange={e=>setNum(setPallet,'h',e.target.value)} placeholder='Высота'/>
              </div>
            </div>

            <div>
              <h2 className='font-semibold mb-2'>Коробка</h2>
              <div className='space-y-2'>
                <Input value={box.w} onChange={e=>setNum(setBox,'w',e.target.value)} />
                <Input value={box.d} onChange={e=>setNum(setBox,'d',e.target.value)} />
                <Input value={box.h} onChange={e=>setNum(setBox,'h',e.target.value)} />
              </div>
            </div>

            <div className='flex gap-2'>
              <Button onClick={()=>setLayersPattern('grid')} variant={layersPattern==='grid'?'default':'outline'}>
                Сетка
              </Button>
              <Button onClick={()=>setLayersPattern('interlock')} variant={layersPattern==='interlock'?'default':'outline'}>
                Шахматка
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className='rounded-2xl shadow-lg md:col-span-2'>
          <CardContent className='p-6'>
            <div className='grid md:grid-cols-4 gap-4 mb-6'>
              <Stat title='В слое' value={result.best}/>
              <Stat title='Слоёв' value={result.layers}/>
              <Stat title='Всего коробок' value={result.total}/>
              <Stat title='Заполнение' value={(result.fill*100).toFixed(1)+'%'}/>
            </div>

            <h2 className='text-xl font-semibold mb-4'>Вид сверху (интерактивная схема выбранной паллеты с паллетой)</h2>
            <div className='mb-4 text-sm bg-gray-50 rounded-2xl p-4'>
              Активная паллета: <b>{palletPresets[preset].name}</b>
            </div>

            <div className='border rounded-2xl p-6 bg-white overflow-auto'>
<div className='mb-4 rounded-2xl border-4 p-4 relative bg-amber-50'>
<div className='text-sm font-semibold mb-3'>Паллета (вид сверху)</div>
<div className='grid grid-cols-3 gap-2 mb-4'>
<div className='h-3 bg-amber-700 rounded'></div>
<div className='h-3 bg-amber-700 rounded'></div>
<div className='h-3 bg-amber-700 rounded'></div>
</div>
              <div className='inline-grid gap-1' style={{gridTemplateColumns:`repeat(${grid[0]?.length||1},40px)`}}>
                {grid.flat().map((cell,i)=>(
                  <motion.div
                    key={i}
                    drag
                    whileDrag={{scale:1.05}}
                    className='h-10 border rounded-xl shadow-sm flex items-center justify-center text-xs bg-orange-100'
                    style={{transform:cell.offset?'translateX(18px)':undefined}}
                  >
                    📦
                  </motion.div>
                ))}
              </div>
            </div>

            <div className='mt-6 rounded-2xl border p-6 bg-white'>
<h2 className='text-xl font-semibold mb-4'>2D схема загрузки еврофуры (11 рядов × 3 паллеты)</h2>
<div className='grid gap-2' style={{gridTemplateColumns:'repeat(3,90px)'}}>
{Array.from({length:33}).map((_,i)=>{
 const used=smartResult && i < (smartResult.palletsNeeded||0);
 return <div key={i} className={`h-16 rounded-2xl border flex items-center justify-center text-sm ${used?'bg-orange-100':'bg-gray-50'}`}>
Ряд {Math.floor(i/3)+1}
</div>
})}
</div>
{smartResult && <div className='mt-5 rounded-xl p-4 bg-gray-50'>
<div><b>Загружено рядов:</b> {Math.ceil((smartResult.palletsNeeded||1)/3)}</div>
<div><b>Тариф за паллету:</b> €95</div>
<div><b>Стоимость перевозки:</b> €{((smartResult.palletsNeeded||1)*95)}</div>
<div><b>Логистика на изделие:</b> €{((((smartResult.palletsNeeded||1)*95)/Math.max(1,smartResult.total||1))).toFixed(2)}</div>
</div>}
</div>
<div className='mt-3 text-sm text-gray-600'>📦 Коробки размещаются непосредственно на визуальной паллете. Для разных SKU можно перетаскивать коробки и собирать смешанные паллеты.</div>
</div>
<div className='mt-6 flex gap-3 flex-wrap'>
              <Button onClick={()=>runSmartOptimizer()}>Умный подбор паллеты</Button>
              <Button variant='outline'>Расчёт еврофуры LTL</Button>
              <Button variant='outline'>Сохранить проект KARMA</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function Stat({title,value}){
 return (
  <div className='rounded-2xl border p-4'>
   <div className='text-sm text-gray-500'>{title}</div>
   <div className='text-2xl font-bold mt-2'>{value}</div>
  </div>
 )
}
