import { configureStore } from "@reduxjs/toolkit";
import userReducer from '../reducers/UserSlice'
import toastSlice from '../reducers/ToastSlice'


export default configureStore({
    reducer: {
        user: userReducer,
        toast: toastSlice,
    }
})