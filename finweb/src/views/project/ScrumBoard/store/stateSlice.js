import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

const url = process.env.REACT_APP_API_URL

export const fetchTicketPriorities = createAsyncThunk(
    'scrumBoard/fetchTicketPriorities',
    async () => {
        const res = await fetch(`${url}/service/hr/TicketPriority`, {
            method: 'GET',
            headers: {
                accept: '*/*',
                OrganisationAuthorizeKey: '1',
            },
        })

        if (!res.ok) {
            throw new Error('Failed to fetch ticket priorities')
        }

        return await res.json()
    }
)

const stateSlice = createSlice({
    name: 'scrumBoard/state',
    initialState: {
        dialogOpen: false,
        dialogView: '',
        ticketId: '',
        board: '',
        selectedTab: 'All',

        ticketPriorities: [],
        ticketPrioritiesLoading: false,
        ticketPrioritiesError: null,
    },

    reducers: {
        openDialog: (state) => {
            state.dialogOpen = true
        },
        closeDialog: (state) => {
            state.dialogOpen = false
            state.ticketId = ''
            state.board = ''
            state.dialogView = ''
        },
        updateDialogView: (state, action) => {
            state.dialogView = action.payload
        },
        setSelectedTicketId: (state, action) => {
            state.ticketId = action.payload
        },
        setSelectedBoard: (state, action) => {
            state.board = action.payload
        },
        setSelectedTab: (state, action) => {
            state.selectedTab = action.payload
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchTicketPriorities.pending, (state) => {
                state.ticketPrioritiesLoading = true
                state.ticketPrioritiesError = null
            })
            .addCase(fetchTicketPriorities.fulfilled, (state, action) => {
                state.ticketPrioritiesLoading = false
                state.ticketPriorities = action.payload
            })
            .addCase(fetchTicketPriorities.rejected, (state, action) => {
                state.ticketPrioritiesLoading = false
                state.ticketPrioritiesError = action.error.message
            })
    },
})

export const {
    openDialog,
    updateDialogView,
    closeDialog,
    setSelectedTicketId,
    setSelectedBoard,
    setSelectedTab,
} = stateSlice.actions

export default stateSlice.reducer
