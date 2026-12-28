import React from 'react'
import { assets, features } from '../assets/assets'

const BottomBanner = () => {
  return (
    <section className='relative mt-20 rounded-3xl overflow-hidden border border-emerald-100/80 shadow-sm'>
      <img src={assets.bottom_banner_image} alt="Why shop with GreenCart" className='w-full hidden md:block object-cover' />
      <img src={assets.bottom_banner_image_sm} alt="Why shop with GreenCart" className='w-full md:hidden object-cover' />

      <div className='absolute inset-0 flex flex-col items-center md:items-end justify-start md:justify-center pt-10 md:pt-0 px-6 md:pr-14 lg:pr-20'>
        <div className="bg-white/80 md:bg-transparent backdrop-blur-xs md:backdrop-blur-none rounded-2xl p-5 md:p-0 max-w-md">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">The GreenCart Promise</span>
          <h2 className='text-2xl md:text-3xl font-bold tracking-tight text-gray-900 mt-1 mb-5'>
            Why We Are the Best?
          </h2>
          <div className="space-y-3.5">
            {features.map((feature, index) => (
              <div key={index} className='flex items-start gap-3.5'>
                <div className="shrink-0 w-10 h-10 md:w-11 md:h-11 rounded-xl bg-emerald-100/90 flex items-center justify-center p-2">
                  <img src={feature.icon} alt="" className='w-full h-full object-contain' />
                </div>
                <div>
                  <h3 className='text-base md:text-lg font-semibold text-gray-900 leading-snug'>{feature.title}</h3>
                  <p className='text-gray-600 text-xs md:text-sm leading-relaxed'>{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default BottomBanner
