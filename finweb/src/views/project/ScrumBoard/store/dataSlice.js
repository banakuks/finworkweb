import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import {
    apiGetScrumBoards,
    apiGetScrumBoardtMembers,
} from 'services/ProjectService'
import axios from 'axios'
import { jwtDecode } from 'jwt-decode'
import store from 'store/index'

export const getBoards = createAsyncThunk('scrumBoard/getBoards', async () => {
    const url = process.env.REACT_APP_API_URL

    const token = store.getState().auth.session.token
    const decoded = jwtDecode(token)
    const OrganisationAuthorizeKey = decoded?.CoreOrganisationID

    const res = await axios.get(`${url}/service/hr/Ticket/kanban`, {
        headers: { OrganisationAuthorizeKey },
    })

    const data = res.data

    const allowedStatuses = ['NEW', 'INPR', 'RES']

    const filteredData = data.filter((group) =>
        allowedStatuses.includes(group.status.code)
    )

    const columns = {}
    const cards = {}
    const columnOrder = []

    filteredData.forEach((group) => {
        const statusId = group.status.id
        const columnId = `status-${statusId}`

        columns[columnId] = {
            id: columnId,
            title: group.status.status,
            color: group.status.color,
            statusCode: group.status.code,
            cardIds: group.tickets.map((t) => `ticket-${t.id}`),
        }

        group.tickets.forEach((t) => {
            cards[`ticket-${t.id}`] = {
                id: `ticket-${t.id}`,
                ticketId: t.id,
                name: t.title,
                description: t.description,
                subject: t.subject,
                category: t.category,
                priority: t.priority,
                createdAt: t.createdAt,
                members: (t.team?.members || []).map((m, i) => ({
                    id: `${t.id}-m-${i}`,
                    name: m,
                    img: '/img/avatars/thumb-1.jpg',
                })),
                numberOfMessages: t.numberOfMessages,
                numberOfAttachments: t.numberOfAttachments,
            }
        })

        columnOrder.push(columnId)
    })

    return { columns, cards, columnOrder }
})

export const getMembers = createAsyncThunk(
    'scrumBoard/getMembers',
    async () => {
        const response = await apiGetScrumBoardtMembers()
        return response.data
    }
)

const dataSlice = createSlice({
    name: 'scrumBoard/data',
    initialState: {
        loading: true,
        columns: {},
        ordered: [],
        cards: {},
        boardMembers: [],
        allMembers: [],
    },
    reducers: {
        updateOrdered: (state, action) => {
            state.ordered = action.payload
        },
        updateColumns: (state, action) => {
            state.columns = action.payload
        },
        updateBoardMembers: (state, action) => {
            state.boardMembers = action.payload
        },
        updateCards: (state, action) => {
            state.cards = action.payload
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getBoards.pending, (state) => {
                state.loading = true
            })
            .addCase(getBoards.fulfilled, (state, action) => {
                state.loading = false
                state.columns = action.payload.columns
                state.cards = action.payload.cards
                state.ordered = action.payload.columnOrder
            })
            .addCase(getBoards.rejected, (state) => {
                state.loading = false
            })
            .addCase(getMembers.fulfilled, (state, action) => {
                state.boardMembers = action.payload.participantMembers || []
                state.allMembers = action.payload.allMembers || []
            })
    },
})

export const { updateOrdered, updateColumns, updateBoardMembers, updateCards } =
    dataSlice.actions

export default dataSlice.reducer
