import {
  createSlice,
  createAsyncThunk,
  createSelector,
} from "@reduxjs/toolkit";
import { type Seat } from "../../types";
import { type RootState } from "../index";

interface SeatsState {
  seatsByShowtime: { [showtimeId: string]: Seat[] };
  loading: boolean;
  error: string | null;
  currentShowtimeId: string | null;
}

const initialState: SeatsState = {
  seatsByShowtime: {},
  loading: false,
  error: null,
  currentShowtimeId: null,
};

// Selector function to get seats for a specific showtime (memoized)
export const selectSeatsByShowtimeId = createSelector(
  [
    (state: RootState) => state.seats.seatsByShowtime,
    (_state: RootState, showtimeId: string) => showtimeId,
  ],
  (seatsByShowtime, showtimeId) => seatsByShowtime[showtimeId] || []
);

// 1. getSeats (fetchSeatsByShowtimeId)
export const fetchSeatsByShowtimeId = createAsyncThunk<
  Seat[],
  string,
  { rejectValue: string }
>("seats/fetchSeats", async (showtimeId, { rejectWithValue }) => {
  try {
    const response = await fetch(
      `http://localhost:3001/seats?showtimeId=${showtimeId}`
    );
    if (!response.ok) {
      // If response is not OK, it's a server error
      throw new Error(`Server error: ${response.statusText}`);
    }
    const data: Seat[] = await response.json();
    // Always return data, even if empty. Let initializeSeatsForShowtime decide if it needs to generate.
    return data;
  } catch (error: unknown) {
    // Catch network errors or errors from the above throw
    if (error instanceof Error) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue("An unknown error occurred while fetching seats.");
  }
});

// 3. updateSeats (updateSeatAvailability)
export const updateSeatAvailability = createAsyncThunk<
  Seat,
  { seatId: string; isAvailable: boolean },
  { rejectValue: string }
>(
  "seats/updateSeatAvailability",
  async ({ seatId, isAvailable }, { rejectWithValue }) => {
    try {
      const response = await fetch(`http://localhost:3001/seats/${seatId}`, {
        method: "PATCH", // Use PATCH to update specific fields
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable }),
      });
      if (!response.ok) {
        throw new Error(`Failed to update seat ${seatId}`);
      }
      const updatedSeat: Seat = await response.json();
      return updatedSeat;
    } catch (error: unknown) {
      if (error instanceof Error) {
        return rejectWithValue(
          error.message || "Failed to update seat availability"
        );
      }
      return rejectWithValue("Failed to update seat availability");
    }
  }
);

const seatsSlice = createSlice({
  name: "seats",
  initialState,
  reducers: {
    clearSeats: (state) => {
      state.seatsByShowtime = {};
      state.error = null;
      state.currentShowtimeId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch seats
      .addCase(fetchSeatsByShowtimeId.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        console.clear();
        state.currentShowtimeId = action.meta.arg;
      })
      .addCase(fetchSeatsByShowtimeId.fulfilled, (state, action) => {
        state.loading = false;
        const showtimeId = state.currentShowtimeId;
        if (showtimeId) {
          state.seatsByShowtime[showtimeId] = action.payload;
        }
      })
      .addCase(fetchSeatsByShowtimeId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong fetching seats";
        const showtimeId = state.currentShowtimeId;
        if (showtimeId) {
          state.seatsByShowtime[showtimeId] = [];
        }
      })

      // Update seat availability
      .addCase(updateSeatAvailability.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSeatAvailability.fulfilled, (state, action) => {
        state.loading = false;
        const updatedSeat = action.payload;
        const showtimeId = updatedSeat.showtimeId;
        const seats = state.seatsByShowtime[showtimeId];
        if (seats) {
          const index = seats.findIndex((seat) => seat.id === updatedSeat.id);
          if (index !== -1) {
            seats[index] = updatedSeat;
          }
        }
      })
      .addCase(updateSeatAvailability.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update seat availability";
      });
  },
});


export const { clearSeats } = seatsSlice.actions;

export default seatsSlice.reducer;
