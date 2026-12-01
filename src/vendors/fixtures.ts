import type { Slide } from '../domain'
import { formatStat, topLabel } from '../format'

// shortcut: synthetic, written from memory of the Netflix export with unverified columns; replace with a real anonymized sample before trusting the numbers.
export const netflixCsv = `Profile Name,Start Time,Duration,Attributes,Title,Supplemental Video Type,Device Type,Bookmark,Latest Bookmark,Country
Sam,2026-03-01 02:10:00,01:00:00,,Stranger Things: Season 4: Chapter One,,Apple TV,01:00:00,01:00:00,US (United States)
Sam,2026-03-02 20:00:00,00:30:00,,Stranger Things: Season 4: Chapter Two,,Apple TV,00:30:00,00:30:00,US (United States)
Sam,2026-03-02 21:00:00,00:30:00,,The Bear: Season 1: System,,iPhone,00:30:00,00:30:00,US (United States)
Sam,2026-03-03 21:00:00,00:01:00,,Trailer Thing,TRAILER,iPhone,00:01:00,00:01:00,US (United States)
Sam,2025-12-31 21:00:00,02:00:00,,Old Show: Season 1: Pilot,,iPhone,02:00:00,02:00:00,US (United States)
`

// Columns not given are left empty. Values must not contain commas.
const csvOf = (header: string, rows: Record<string, string>[]) =>
  [header, ...rows.map((r) => header.split(',').map((h) => r[h] ?? '').join(','))].join('\n') + '\n'

// The real header line of Uber's Rider/rider_lifetime_trips-N.csv; every row is synthetic.
const uberTripsHeader =
  'city_name,profile_type,currency_code,timezone,flow,product_type_name,global_product_name,request_timestamp_local,request_timestamp_utc,request_lat,request_lng,begintrip_timestamp_local,begintrip_timestamp_utc,begintrip_lat,begintrip_lng,dropoff_timestamp_local,dropoff_timestamp_utc,dropoff_lat,dropoff_lng,destination_lat,destination_lng,eta,surge_multiplier,is_surged,has_destination,begintrip_string,destination_string,is_pool_matched,request_to_begin_distance_miles,request_to_begin_duration_seconds,trip_distance_miles,trip_duration_seconds,status,is_completed,is_fare_split,is_flat_rate,is_cash_trip,client_app_version,client_device,promotion_local,promotion_usd,credits_local,credits_usd,has_client_upfront_fare,client_upfront_fare_local,client_upfront_fare_usd,original_fare_local,original_fare_usd,base_fare_local,base_fare_usd,surge_fare_local,surge_fare_usd,minimum_fare_roundup_local,minimum_fare_roundup_usd,per_mile_fare_local,per_mile_fare_usd,per_minute_fare_local,per_minute_fare_usd,cancellation_fee_local,cancellation_fee_usd,rounding_down_amount_local,rounding_down_amount_usd,service_fee_local,service_fee_usd,toll_amount_local,toll_amount_usd,booking_fee_local,booking_fee_usd,tip_amount_local_currency,tip_currency_code,payment_type,card_number,fare_distance_miles,fare_duration_minutes,concierge_source_type,wait_time_fare_local,wait_time_fare_usd,driver_cancellation_reason,is_multidestination,long_distance_surcharge_local,long_distance_surcharge_usd,ufp_type,cancellation_type,is_directed_dispatch_trip,wait_duration_minutes,is_scheduled_trip,is_airport_trip'

export const uberTrips = (rows: Record<string, string>[]) => csvOf(uberTripsHeader, rows)

// 2026 has three rides (one late-night, one with only an upfront fare, one with only a request time) for $47.50 and 10.1 miles.
export const uberTripsCsv = uberTrips([
  { city_name: 'San Francisco', currency_code: '', flow: 'UberX', product_type_name: 'uberX', status: 'completed', request_timestamp_local: '2026-03-01 01:20:00', begintrip_timestamp_local: '2026-03-01 01:30:00', trip_distance_miles: '4.6', original_fare_local: '20.00', client_upfront_fare_local: '21.00' },
  { city_name: 'San Francisco', currency_code: 'USD', flow: 'P2P', product_type_name: 'uberX', status: 'completed', request_timestamp_local: '2026-04-01 17:55:00', begintrip_timestamp_local: '2026-04-01 18:05:00', trip_distance_miles: '3.0', original_fare_local: '', client_upfront_fare_local: '15.00' },
  { city_name: 'Oakland', currency_code: 'USD', flow: 'UberX', product_type_name: 'uberXL', status: 'completed', request_timestamp_local: '2026-05-01 18:00:00', begintrip_timestamp_local: '', trip_distance_miles: '2.5', original_fare_local: '12.50' },
  { city_name: 'San Francisco', currency_code: 'USD', flow: 'UberX', product_type_name: 'uberX', status: 'rider_canceled', request_timestamp_local: '2026-05-02 18:00:00', original_fare_local: '5.00' },
  { city_name: 'San Francisco', currency_code: 'USD', flow: 'UberX', product_type_name: 'uberX', status: 'driver_canceled', request_timestamp_local: '2026-05-03 02:00:00', original_fare_local: '5.00' },
  { city_name: 'San Francisco', currency_code: 'USD', flow: 'UberX', product_type_name: 'uberX', status: 'unfulfilled', request_timestamp_local: '2026-05-04 03:00:00' },
  { city_name: 'San Francisco', currency_code: 'USD', flow: 'UberEats', product_type_name: 'Courier', status: 'completed', request_timestamp_local: '2026-06-01 01:00:00', begintrip_timestamp_local: '2026-06-01 01:10:00', trip_distance_miles: '1.0', original_fare_local: '32.00' },
  { city_name: 'San Francisco', currency_code: 'USD', flow: 'UberX', product_type_name: 'uberX', status: 'completed', request_timestamp_local: '2025-06-01 19:00:00', begintrip_timestamp_local: '2025-06-01 19:05:00', trip_distance_miles: '9', original_fare_local: '40.00' },
])

export function headline(slides: Slide[], title: string) {
  const slide = slides.find((s) => s.title === title)
  if (slide?.kind === 'stat') return formatStat(slide)
  if (slide?.kind === 'ranking') return topLabel(slide)
  return undefined
}
