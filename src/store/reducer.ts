import type { AppState, Booking, BookingStatus, Service } from '../types'
import { createInitialState } from '../data/seed'

export type Action =
  | { type: 'ADD_BOOKING'; booking: Booking }
  | { type: 'SET_BOOKING_STATUS'; id: string; status: BookingStatus }
  | { type: 'DELETE_BOOKING'; id: string }
  | { type: 'ADD_SERVICE'; service: Service }
  | { type: 'UPDATE_SERVICE'; service: Service }
  | { type: 'DELETE_SERVICE'; id: string }
  | { type: 'RESET_DATA' }

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_BOOKING':
      return {
        ...state,
        bookings: [...state.bookings, action.booking],
        myBookingIds: [...state.myBookingIds, action.booking.id],
      }

    case 'SET_BOOKING_STATUS':
      return {
        ...state,
        bookings: state.bookings.map((b) =>
          b.id === action.id ? { ...b, status: action.status } : b,
        ),
      }

    case 'DELETE_BOOKING':
      return {
        ...state,
        bookings: state.bookings.filter((b) => b.id !== action.id),
        myBookingIds: state.myBookingIds.filter((id) => id !== action.id),
      }

    case 'ADD_SERVICE':
      return { ...state, services: [...state.services, action.service] }

    case 'UPDATE_SERVICE':
      return {
        ...state,
        services: state.services.map((s) => (s.id === action.service.id ? action.service : s)),
      }

    case 'DELETE_SERVICE':
      return { ...state, services: state.services.filter((s) => s.id !== action.id) }

    case 'RESET_DATA':
      return createInitialState()

    default:
      return state
  }
}
