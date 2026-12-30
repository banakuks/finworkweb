// src/views/project/ProjectList/store/dataSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import {
    apiGetProjectList,
    apiGetScrumBoardtMembers,
    apiPutProjectList,
} from 'services/ProjectService'
import axios from 'axios'
import { jwtDecode } from 'jwt-decode'
import store from 'store/index'

export const getList = createAsyncThunk(
    'projectList/data/getList',
    async () => {
        const url = process.env.REACT_APP_API_URL

        const token = store.getState().auth.session.token
        const decoded = jwtDecode(token)
        const OrganisationAuthorizeKey = decoded?.CoreOrganisationID

        const res = await axios.get(`${url}/service/hr/Project`, {
            headers: { OrganisationAuthorizeKey },
        })

        console.log('PROJECT API RESPONSE:', res.data)

        const projects = Array.isArray(res.data)
            ? res.data
            : Array.isArray(res.data?.data)
            ? res.data.data
            : []

        console.log('PROJECTS TO MAP:', projects)

        const mapped = projects.map((p) => {
            const today = new Date()
            const start = new Date(p.plannedStart)
            const end = new Date(p.plannedEnd)

            let dateProgress = 0

            if (today >= start && today <= end) {
                dateProgress = Math.round(
                    ((today - start) / (end - start)) * 100
                )
            } else if (today > end) {
                dateProgress = 100
            }

            return {
                id: p.id,
                name: p.title,
                desc: p.description || p.subTitle || '',
                totalTask: p.tasks?.total || 0,
                completedTask: p.tasks?.done || 0,
                progression: dateProgress,
                member:
                    p.members?.map((m) => {
                        const firstInitial =
                            m.firstName?.charAt(0)?.toUpperCase() || ''
                        const lastInitial =
                            m.lastName?.charAt(0)?.toUpperCase() || ''

                        return {
                            name: `${m.firstName} ${m.lastName}`,
                            initials: firstInitial + lastInitial,
                        }
                    }) || [],
            }
        })

        return mapped
    }
)

export const getMembers = createAsyncThunk(
    'projectList/data/getMembers',
    async () => {
        const response = await apiGetScrumBoardtMembers()
        return response.data.map((item) => ({
            value: item.id,
            label: item.name,
            img: item.img || '/img/avatars/thumb-1.png',
        }))
    }
)

export const putProject = createAsyncThunk(
    'projectList/data/putProject',
    async (data) => {
        const response = await apiPutProjectList(data)
        return response.data
    }
)

const dataSlice = createSlice({
    name: 'projectList/data',
    initialState: {
        loading: false,
        projectList: [],
        allMembers: [],
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getList.pending, (state) => {
                state.loading = true
            })
            .addCase(getList.fulfilled, (state, action) => {
                state.loading = false
                state.projectList = action.payload || []
            })
            .addCase(getList.rejected, (state, action) => {
                state.loading = false
                state.projectList = []

                console.error('PROJECT LIST ERROR:', action.error)
            })
            .addCase(getMembers.fulfilled, (state, action) => {
                state.allMembers = action.payload || []
            })
            .addCase(putProject.fulfilled, (state, action) => {
                state.projectList = action.payload || []
            })
    },
})

export default dataSlice.reducer
