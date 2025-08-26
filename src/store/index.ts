import { configureStore } from '@reduxjs/toolkit';
import moviesReducer from './slices/moviesSlice';
import bookingReducer from './slices/bookingSlice';
import seatsReducer from './slices/seatsSlice';
import showTimeReducer from './slices/showTimeSlice';
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';

export const store = configureStore({
  reducer: {
    movies: moviesReducer,
    booking: bookingReducer,
    seats: seatsReducer,
    showTimes: showTimeReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch: () => AppDispatch = useDispatch
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector
