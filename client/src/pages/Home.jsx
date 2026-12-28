import React from 'react'
import MainBanner from '../components/MainBanner'
import Categories from '../components/Categories'
import BestSeller from '../components/BestSeller'
import TopDeals from '../components/TopDeals'
import RecipeStrip from '../components/RecipeStrip'
import RecentlyViewed from '../components/RecentlyViewed'
import BottomBanner from '../components/BottomBanner'
import NewsLetter from '../components/NewsLetter'

const Home = () => {
  return (
    <div className='mt-6 sm:mt-8'>
      <MainBanner />
      <Categories />
      <BestSeller />
      <TopDeals />
      <RecipeStrip />
      <RecentlyViewed />
      <BottomBanner />
      <NewsLetter />
    </div>
  )
}

export default Home
