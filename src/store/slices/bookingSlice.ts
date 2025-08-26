import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { Movie, Showtime, Seat, BookingState } from "../../types"

const initialState: BookingState = {
  selectedMovie: null,
  selectedShowtime: null,
  selectedSeats: [],
  totalPrice: 0,
}

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    setSelectedMovie: (state, action: PayloadAction<Movie>) => {
      const movie = action.payload
      if (!movie || !movie.id) {
        console.warn("[Booking] Invalid movie data provided")
        return
      }
      state.selectedMovie = movie
    },
    setSelectedShowtime: (state, action: PayloadAction<Showtime>) => {
      const showtime = action.payload
      if (!showtime || !showtime.id) {
        console.warn("[Booking] Invalid showtime data provided")
        return
      }
      state.selectedShowtime = showtime
    },
    toggleSeatSelection: (state, action: PayloadAction<Seat>) => {
      const seat = action.payload

      // Validate seat data
      if (!seat || !seat.id || typeof seat.price !== "number") {
        console.warn("[Booking] Invalid seat data provided")
        return
      }

      // Prevent selecting unavailable seats
      if (!seat.isAvailable) {
        console.warn("[Booking] Cannot select unavailable seat")
        return
      }

      const existingIndex = state.selectedSeats.findIndex((s) => s.id === seat.id)

      if (existingIndex >= 0) {
        // Remove seat from selection
        state.selectedSeats.splice(existingIndex, 1)
      } else {
        // Add seat to selection with validation
        const seatToAdd = { ...seat, isSelected: true }
        state.selectedSeats.push(seatToAdd)
      }

      state.totalPrice = state.selectedSeats.reduce((total, seat) => {
        const price = typeof seat.price === "number" ? seat.price : 0
        return total + price
      }, 0)
    },
    updateSeatAvailability: (state, action: PayloadAction<{ showtimeId: string; availableSeats: number }>) => {
      const { showtimeId, availableSeats } = action.payload

      if (!showtimeId || typeof availableSeats !== "number" || availableSeats < 0) {
        console.warn("[Booking] Invalid seat availability data provided")
        return
      }

      if (state.selectedShowtime?.id === showtimeId) {
        state.selectedShowtime = {
          ...state.selectedShowtime,
          availableSeats,
        }
      }
    },
    clearSelection: (state) => {
      state.selectedSeats = []
      state.totalPrice = 0
    },
    resetBooking: (state) => {
      Object.assign(state, initialState)
    },
    removeSeatById: (state, action: PayloadAction<string>) => {
      const seatId = action.payload
      if (!seatId) {
        console.warn("[Booking] Invalid seat ID provided")
        return
      }

      const initialLength = state.selectedSeats.length
      state.selectedSeats = state.selectedSeats.filter((seat) => seat.id !== seatId)

      // Only recalculate if seats were actually removed
      if (state.selectedSeats.length !== initialLength) {
        state.totalPrice = state.selectedSeats.reduce((total, seat) => {
          const price = typeof seat.price === "number" ? seat.price : 0
          return total + price
        }, 0)
      }
    },
  },
})

export const {
  setSelectedMovie,
  setSelectedShowtime,
  updateSeatAvailability,
  toggleSeatSelection,
  clearSelection,
  resetBooking,
  removeSeatById,
} = bookingSlice.actions

export default bookingSlice.reducer
