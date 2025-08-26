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

export const generateSeats = (showtime: Showtime): Seat[] => {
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
  async () => {
    const response = await fetch("http://localhost:3001/showtimes");
    if (!response.ok) {
      throw new Error("Failed to fetch showtimes");
    }
    return await response.json();
  }
);


const handleSaveSeats = async (seats: Seat[]) => {
  try {
    const responses = await Promise.all(
      seats.map(seat =>
        fetch(`http://localhost:3001/seats`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(seat),
        })
      )
    );
    return await Promise.all(responses.map(res => res.json()));
  } catch (error) {
    console.error("Error saving seats:", error);
    throw error;
  }
};


export const createNewShowTime = createAsyncThunk<Showtime, Showtime>(
  "showtimes/create",
  async (showtime: Showtime) => {
    const response = await fetch("http://localhost:3001/showtimes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(showtime),
    });
    if (!response.ok) {
      throw new Error("Failed to create showtime");
    }
    // Save seats after showtime creation
    const seats = generateSeats(showtime);
    await handleSaveSeats(seats);
    return await response.json();
  }
);

export const removeShowTime = createAsyncThunk<string, string>(
  "showtimes/delete",
  async (id: string) => {
    const response = await fetch(`http://localhost:3001/showtimes/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error("Failed to delete showtime");
    }
    return id;
  }
);

const showTimeSlice = createSlice({
  name: "showtimes",
  initialState,
  reducers: {
    addShowTime: (state, action: PayloadAction<Showtime>) => {
      state.showTimes.push(action.payload);
    },
    removeShowtimeLocal: (state, action: PayloadAction<string>) => {
      state.showTimes = state.showTimes.filter(
        (showtime) => showtime.id !== action.payload
      );
    },
    setSelectedShowtime: (state, action: PayloadAction<Showtime>) => {
      state.selectedShowtime = action.payload;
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
        state.error = action.error.message || "Failed to fetch showtimes";
      })
      .addCase(createNewShowTime.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createNewShowTime.fulfilled, (state, action) => {
        state.loading = false;
        state.showTimes.push(action.payload);
      })
      .addCase(createNewShowTime.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to create showtime";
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
        state.error = action.error.message || "Failed to delete showtime";
      });
  },
});

export const { addShowTime, removeShowtimeLocal, setSelectedShowtime } =
  showTimeSlice.actions;

export default showTimeSlice.reducer;
