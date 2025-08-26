import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { Seat, Showtime } from "../../types";

interface ShowTimeState {
  showTimes: Showtime[];
  loading: boolean;
  error: string | null;
  selectedShowtime: Showtime | null;
}

const initialState: ShowTimeState = {
  showTimes: [],
  loading: false,
  error: null,
  selectedShowtime: null,
};

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export const generateSeats = (showtime: Showtime): Seat[] => {
  if (!showtime || !showtime.rows || !showtime.seatsPerRow) {
    throw new Error("Invalid showtime data provided");
  }

  const seats: Seat[] = [];
  showtime.rows.forEach((row, rowIndex) => {
    for (let seatNumber = 1; seatNumber <= showtime.seatsPerRow; seatNumber++) {
      // VIP should be highest rows, not lowest
      const seatType =
        rowIndex < 2 ? "vip" : rowIndex < 6 ? "premium" : "regular";
      const basePrice =
        seatType === "vip" ? 22.99 : seatType === "premium" ? 18.99 : 12.99;

      seats.push({
        id: `${showtime.id}-${row}${seatNumber}`,
        row,
        number: seatNumber,
        isAvailable: true,
        isSelected: false,
        type: seatType,
        price: basePrice,
        showtimeId: showtime.id,
      });
    }
  });

  return seats;
};

export const fetchShowTimes = createAsyncThunk<Showtime[]>(
  "showtimes/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/showtimes`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("Invalid response format: expected array");
      }
      return data;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to fetch showtimes"
      );
    }
  }
);

const handleSaveSeats = async (seats: Seat[]): Promise<Seat[]> => {
  if (!seats || seats.length === 0) {
    return [];
  }

  try {
    const responses = await Promise.all(
      seats.map(async (seat) => {
        const response = await fetch(`${API_BASE_URL}/seats`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(seat),
        });

        if (!response.ok) {
          throw new Error(`Failed to save seat ${seat.id}: ${response.status}`);
        }

        return response.json();
      })
    );

    return responses;
  } catch (error) {
    console.error("Error saving seats:", error);
    throw new Error(
      `Failed to save seats: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
};

const handleDeleteSeat = async (seatId: string): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/seats/${seatId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(`Failed to delete seat ${seatId}: ${response.status}`);
    }
  } catch (error) {
    console.error("Error deleting seat:", error);
    throw new Error(
      `Failed to delete seat: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
};

export const createNewShowTime = createAsyncThunk<Showtime, Showtime>(
  "showtimes/create",
  async (showtime: Showtime, { rejectWithValue }) => {
    try {
      if (!showtime || !showtime.id) {
        throw new Error("Invalid showtime data provided");
      }

      const response = await fetch(`${API_BASE_URL}/showtimes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(showtime),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const createdShowtime = await response.json();

      // Save seats after showtime creation
      try {
        const seats = generateSeats(showtime);
        await handleSaveSeats(seats);
      } catch (seatError) {
        console.warn("Showtime created but seat generation failed:", seatError);
        // Don't fail the entire operation if seats can't be created
      }

      return createdShowtime;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to create showtime"
      );
    }
  }
);

export const removeShowTime = createAsyncThunk<string, string>(
  "showtimes/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      if (!id || typeof id !== "string") {
        throw new Error("Invalid showtime ID provided");
      }
      const allSeats = await fetch(`${API_BASE_URL}/seats`);
      if (!allSeats.ok) {
        throw new Error(
          `Failed to fetch seats for showtime ${id}: ${allSeats.status}`
        );
      }
      const seats = await allSeats.json();
      const showTimeSeats = seats.filter(
        (seat: Seat) => seat.showtimeId === id
      );
      await Promise.all(
        showTimeSeats.map((seat: Seat) => handleDeleteSeat(seat.id))
      );
      const response = await fetch(`${API_BASE_URL}/showtimes/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return id;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to delete showtime"
      );
    }
  }
);

const showTimeSlice = createSlice({
  name: "showtimes",
  initialState,
  reducers: {
    addShowTime: (state, action: PayloadAction<Showtime>) => {
      const exists = state.showTimes.some((st) => st.id === action.payload.id);
      if (!exists) {
        state.showTimes.push(action.payload);
      }
    },
    removeShowtimeLocal: (state, action: PayloadAction<string>) => {
      state.showTimes = state.showTimes.filter(
        (showtime) => showtime.id !== action.payload
      );
    },
    setSelectedShowtime: (state, action: PayloadAction<Showtime | null>) => {
      state.selectedShowtime = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchShowTimes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchShowTimes.fulfilled, (state, action) => {
        state.loading = false;
        state.showTimes = action.payload;
      })
      .addCase(fetchShowTimes.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) ||
          action.error.message ||
          "Failed to fetch showtimes";
      })
      .addCase(createNewShowTime.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createNewShowTime.fulfilled, (state, action) => {
        state.loading = false;
        const exists = state.showTimes.some(
          (st) => st.id === action.payload.id
        );
        if (!exists) {
          state.showTimes.push(action.payload);
        }
      })
      .addCase(createNewShowTime.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) ||
          action.error.message ||
          "Failed to create showtime";
      })
      .addCase(removeShowTime.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeShowTime.fulfilled, (state, action) => {
        state.loading = false;
        state.showTimes = state.showTimes.filter(
          (showtime) => showtime.id !== action.payload
        );
      })
      .addCase(removeShowTime.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) ||
          action.error.message ||
          "Failed to delete showtime";
      });
  },
});

export const {
  addShowTime,
  removeShowtimeLocal,
  setSelectedShowtime,
  clearError,
} = showTimeSlice.actions;

export default showTimeSlice.reducer;
