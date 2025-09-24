/* eslint-disable react/prop-types */
import { useEffect, useState } from "react"

function App ()
{
  const [prayers, setPrayers] = useState( {} )
  const [nextPrayer, setNextPrayer] = useState( null )
  const [timeLeft, setTimeLeft] = useState( "" )

  useEffect( () =>
  {
    const fetchPrayers = async () =>
    {
      try
      {
        const response = await fetch(
          "https://api.aladhan.com/v1/timingsByCity?city=Damascus&country=Syria"
        )
        const result = await response.json()
        setPrayers( result.data.timings )
      } catch ( error )
      {
        console.error( "خطأ في جلب أوقات الصلاة:", error )
      }
    }
    fetchPrayers()
  }, [] )

  const pad = ( num ) => num.toString().padStart( 2, "0" )


  useEffect( () =>
  {
    if ( !prayers.Fajr ) return

    const prayerTimes = [
      { name: "الفجر", time: prayers.Fajr },
      { name: "الظهر", time: prayers.Dhuhr },
      { name: "العصر", time: prayers.Asr },
      { name: "المغرب", time: prayers.Sunset },
      { name: "العشاء", time: prayers.Isha },
    ]

    const getNextPrayer = () =>
    {
      const now = new Date()
      const nowMinutes = now.getHours() * 60 + now.getMinutes()

      for ( let prayer of prayerTimes )
      {
        const [h, m] = prayer.time.split( ":" ).map( Number )
        const prayerMinutes = h * 60 + m
        if ( prayerMinutes > nowMinutes ) return prayer
      }

      return prayerTimes[0] // إذا خلص اليوم، يرجع صلاة الفجر لليوم التالي
    }

    const updateCountdown = () =>
    {
      const upcoming = getNextPrayer()
      setNextPrayer( upcoming )

      const nowDate = new Date()
      let target = new Date()
      const [h, m] = upcoming.time.split( ":" ).map( Number )
      target.setHours( h, m, 0, 0 )
      if ( target < nowDate ) target.setDate( target.getDate() + 1 )

      const diff = target - nowDate
      const hours = Math.floor( diff / 1000 / 60 / 60 )
      const minutes = Math.floor( ( diff / 1000 / 60 ) % 60 )
      const seconds = Math.floor( ( diff / 1000 ) % 60 )

      setTimeLeft( `${ pad( hours ) }:${ pad( minutes ) }:${ pad( seconds ) }` )
    }

    updateCountdown()
    const interval = setInterval( updateCountdown, 1000 )
    return () => clearInterval( interval )
  }, [prayers] )

  const day = new Date()
  const fullDateAndTime = `${ day.getFullYear() }/${ pad(
    day.getMonth() + 1
  ) }/${ pad( day.getDate() ) } || ${ pad( day.getHours() ) }:${ pad( day.getMinutes() ) }`

  return (
    <div className="bg-gradient-to-b bg-blue-950 min-h-screen text-white flex flex-col">
      {/* Header */ }
      <header className="w-full text-center py-6 bg-blue-950 shadow-md">
        <h2 className="text-lg">{ fullDateAndTime }</h2>
        <h1 className="font-bold text-4xl">دمشق</h1>
      </header>

      {/* Next prayer countdown */ }
      <section className="flex flex-col items-center justify-center mt-6">
        <h2 className="mb-2 text-xl">متبقي حتى صلاة { nextPrayer?.name }</h2>
        <h1 className="font-bold text-5xl tracking-wider">{ timeLeft }</h1>
      </section>

      {/* Line */ }
      <span className="bg-white/30 w-3/4 h-[1px] mx-auto my-6"></span>

      {/* Cards */ }
      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 px-6 pb-10">
        <Card img="/img/fajr-prayer.png" title="الفجر" time={ prayers.Fajr } />
        <Card img="/img/dhhr-prayer-mosque.png" title="الظهر" time={ prayers.Dhuhr } />
        <Card img="/img/asr-prayer-mosque.png" title="العصر" time={ prayers.Asr } />
        <Card img="/img/sunset-prayer-mosque.png" title="المغرب" time={ prayers.Sunset } />
        <Card img="/img/night-prayer-mosque.png" title="العشاء" time={ prayers.Isha } />
      </section>
    </div>
  )
}

const Card = ( { img, title, time } ) =>
{
  return (
    <div className="bg-white text-gray-800 flex flex-col items-center p-4 rounded-2xl shadow-lg hover:scale-105 transition-transform">
      <img src={ img } alt={ title } className="w-20 h-20 object-contain" />
      <h2 className="mt-4 text-xl">{ title }</h2>
      <h1 className="mt-2 mb-2 font-bold text-3xl text-blue-800">{ time }</h1>
    </div>
  )
}

export default App
