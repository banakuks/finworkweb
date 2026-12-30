import React, { useEffect, useState, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { updateColumns, updateCards } from './store/dataSlice'
import { MdDelete, MdEdit } from 'react-icons/md'
import Swal from 'sweetalert2'
import { debounce } from 'lodash'

import {
    Spinner,
    Avatar,
    Tooltip,
    Card,
    Button,
    Input,
    Dropdown,
    Tag,
    Select,
    Badge,
} from 'components/ui'
import UsersAvatarGroup from 'components/shared/UsersAvatarGroup'
import dayjs from 'dayjs'
import cloneDeep from 'lodash/cloneDeep'
import {
    HiOutlinePlus,
    HiOutlineClipboardList,
    HiOutlinePaperClip,
    HiOutlineDownload,
    HiOutlineTrash,
    HiOutlineChatAlt,
    HiX,
    HiOutlineTag,
    HiOutlineUserGroup,
    HiOutlineFlag,
    HiOutlineStatusOnline,
} from 'react-icons/hi'
import { createUID } from './utils'
import axios from 'axios'
import { jwtDecode } from 'jwt-decode'
import { toast } from 'react-hot-toast'

export const createCommentObject = (message) => {
    return {
        id: createUID(10),
        name: 'Carolyn Perkins',
        src: '/img/avatars/thumb-1.jpg',
        message: message,
        date: new Date(),
    }
}

const TicketSection = ({ title, icon, children, ticketClose }) => {
    return (
        <div className="mb-8 border-b border-gray-100 pb-6 last:border-0">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="text-gray-400 text-xl">{icon}</div>
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                        {title}
                    </h3>
                </div>
                {ticketClose && (
                    <Button
                        size="sm"
                        shape="circle"
                        variant="plain"
                        icon={<HiX className="text-lg" />}
                        onClick={() => ticketClose()}
                    />
                )}
            </div>
            {children}
        </div>
    )
}

const AddMoreMember = () => {
    return (
        <Tooltip title="Add More">
            <Avatar
                className="cursor-pointer bg-gray-100 hover:bg-gray-200 transition-colors"
                shape="circle"
                size={30}
            >
                <HiOutlinePlus className="text-gray-500" />
            </Avatar>
        </Tooltip>
    )
}

// Reusable info row component
const InfoRow = ({ label, value, color }) => (
    <div className="flex items-center justify-between py-2">
        <span className="text-xs text-gray-500 font-medium">{label}</span>
        {typeof value === 'string' ? (
            <span className={`text-sm font-medium ${color || 'text-gray-800'}`}>
                {value}
            </span>
        ) : (
            value
        )}
    </div>
)

const TicketContent = ({ onTicketClose, id }) => {
    const url = process.env.REACT_APP_API_URL
    const token = useSelector((state) => state.auth.session.token)
    const decodedToken = jwtDecode(token)
    const OrganisationAuthorizeKey = decodedToken?.CoreOrganisationID
    const createdByID = parseInt(decodedToken?.nameid)
    const ticketId = useSelector((state) => state.scrumBoard.state.ticketId)
    const columns = useSelector((state) => state.scrumBoard.data.columns)
    const boardMembers = useSelector(
        (state) => state.scrumBoard.data.boardMembers
    )
    const [isDeleting, setIsDeleting] = useState(false)

    const [isEdit, setIsEdit] = useState(false)

    const [priorityList, setPriorityList] = useState([])
    const [statusList, setStatusList] = useState([])
    const [subjectList, setSubjectList] = useState([])
    const [categoryList, setCategoryList] = useState([])
    const [subjectOptions, setSubjectOptions] = useState([])
    const [isSubjectLoading, setIsSubjectLoading] = useState(false)
    const [hasUpdated, setHasUpdated] = useState(false)

    const getPriorities = async () => {
        try {
            const res = await axios.get(`${url}/service/hr/TicketPriority`, {
                headers: { OrganisationAuthorizeKey },
            })
            setPriorityList(res.data)
        } catch (err) {
            console.error('Error loading priorities', err)
        }
    }

    const getStatuses = async () => {
        try {
            const res = await axios.get(`${url}/service/hr/TicketStatus`, {
                headers: { OrganisationAuthorizeKey },
            })
            setStatusList(res.data)
        } catch (err) {
            console.error('Error loading statuses', err)
        }
    }

    const getSubjects = async () => {
        try {
            const res = await axios.get(`${url}/service/hr/TicketSubject`, {
                headers: { OrganisationAuthorizeKey },
            })
            setSubjectList(res.data)
        } catch (err) {
            console.error('Error loading subjects', err)
        }
    }

    const getCategories = async () => {
        try {
            const res = await axios.get(`${url}/service/hr/TicketCategory`, {
                headers: { OrganisationAuthorizeKey },
            })
            setCategoryList(res.data)
        } catch (err) {
            console.error('Error loading categories', err)
        }
    }

    const [editData, setEditData] = useState({
        id: null,
        title: '',
        description: '',
        statusID: null,
        priorityID: null,
        subjectID: null,
        subjectName: '',
        category: '',
    })

    const dispatch = useDispatch()

    const [ticketData, setTicketData] = useState({})
    const [loading, setLoading] = useState(false)

    const allowedStatusCodes = ['NEW', 'INPR', 'RES']

    const filteredStatusList = statusList.filter((s) =>
        allowedStatusCodes.includes(s.code)
    )

    const commentInput = useRef()

    const cards = useSelector((state) => state.scrumBoard.data.cards)

    const getTicketDetail = async () => {
        setLoading(true)
        try {
            const res = await axios.get(
                `${url}/service/hr/Ticket/id?id=${ticketId.replace(
                    'ticket-',
                    ''
                )}`,
                {
                    headers: { OrganisationAuthorizeKey },
                }
            )

            const ticket = res.data

            setTicketData({
                ticketId: `ticket-${ticket.id}`,
                id: ticket.id,
                name: ticket.title || '',
                description: ticket.description || '',
                subject: ticket.subject?.name || '',
                category: ticket.category || '',
                status: ticket.status || null,
                priority: ticket.priority || null,
                members: ticket.members || [],
                comments:
                    ticket.messages?.map((m) => ({
                        id: m.id,
                        name: m.createdByName || 'Unknown',
                        src: '/img/avatars/thumb-1.jpg',
                        message: m.content,
                        date: m.time,
                    })) || [],
            })

            setEditData({
                id: ticket.id,
                title: ticket.title || '',
                description: ticket.description || '',
                statusID: ticket.status?.id ?? null,
                priorityID: ticket.priority?.id ?? null,
                subjectID: ticket.subject?.id ?? null,
                subjectName: ticket.subject?.name || '',
                category: ticket.category || '',
            })
        } catch (e) {
            console.error('Error loading ticket details:', e)
        }
        setLoading(false)
    }

    useEffect(() => {
        getTicketDetail()
        getPriorities()
        getStatuses()
        getSubjects()
        getCategories()
    }, [ticketId])

    const fetchSubjectOptions = debounce(async (inputValue) => {
        if (!inputValue) {
            setSubjectOptions([])
            return
        }
        setIsSubjectLoading(true)
        try {
            const res = await axios.get(
                `${url}/service/Subject/search?type=all&value=${inputValue}`,
                { headers: { OrganisationAuthorizeKey } }
            )
            const formatted = res.data.map((item) => ({
                value: item.id,
                label: item.uniqueNumber
                    ? `${item.name} (${item.uniqueNumber})`
                    : item.name,
                data: item,
            }))
            setSubjectOptions(formatted)
        } catch (e) {
            console.error(e)
        } finally {
            setIsSubjectLoading(false)
        }
    }, 500)

    const handleSubjectChange = (option) => {
        const subject = option?.data
        if (!subject) {
            setEditData((prev) => ({
                ...prev,
                subjectID: null,
                subjectName: '',
            }))
            return
        }
        setEditData((prev) => ({
            ...prev,
            subjectID: subject.id,
            subjectName: subject.name,
        }))
    }

    const handleDelete = async () => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            html: 'Dëshiron vërtet ta fshish këtë? Ky veprim nuk mund të kthehet pas.',
            icon: 'warning',
            iconColor: '#DC2626',
            showCancelButton: true,
            confirmButtonColor: '#DC2626',
            cancelButtonColor: '#E5E7EB',
            confirmButtonText: 'Po',
            cancelButtonText: 'Anulo',
            buttonsStyling: true,
            reverseButtons: true,
        })
        if (!result.isConfirmed) return
        try {
            setIsDeleting(true)
            const realId = ticketId.replace('ticket-', '')
            await axios.delete(`${url}/service/hr/Ticket?id=${realId}`, {
                headers: { OrganisationAuthorizeKey },
            })
            const updatedCards = cloneDeep(cards)
            delete updatedCards[`ticket-${realId}`]
            dispatch(updateCards(updatedCards))
            const updatedColumns = cloneDeep(columns)
            for (const colId in updatedColumns) {
                updatedColumns[colId].cardIds = updatedColumns[
                    colId
                ].cardIds.filter((cid) => cid !== `ticket-${realId}`)
            }
            dispatch(updateColumns(updatedColumns))
            toast.success('deleted-success')
            onTicketClose()
        } catch (error) {
            toast.error(
                `${
                    error?.response?.data?.error ||
                    'An unexpected error occurred.'
                } ${error?.response?.data?.message || ''}`
            )
        } finally {
            setIsDeleting(false)
        }
    }

    const submitComment = async () => {
        const message = commentInput.current.value
        if (!message.trim()) return
        try {
            const payload = {
                id: 0,
                ticketID: Number(ticketId.replace('ticket-', '')),
                content: message,
                createdByID,
            }
            await axios.post(`${url}/service/hr/TicketMessage`, payload, {
                headers: {
                    OrganisationAuthorizeKey,
                    Authorization: `Bearer ${token}`,
                },
            })
            await getTicketDetail()
            commentInput.current.value = ''
        } catch (err) {
            console.error('Gabim gjatë ruajtjes së komentit:', err)
            toast.error('Nuk u ruajt komenti!')
        }
    }

    const handleTicketClose = () => {
        onTicketClose?.()

        if (hasUpdated) {
            window.location.reload()
        }
    }

    const onUpdateColumn = () => {
        const data = cloneDeep(columns)
        for (const key in data) {
            const column = data[key]
            if (column.cardIds?.includes(ticketId)) {
                break
            }
        }
        dispatch(updateColumns(data))
    }

    const onAddMemberClick = (id) => {
        const newMember = boardMembers.find((member) => member.id === id)
        const members = cloneDeep(ticketData.members)
        members.push(newMember)
        setTicketData((prevState) => ({
            ...prevState,
            ...{ members: members },
        }))
    }

    const deleteComment = async (commentId) => {
        try {
            await axios.delete(
                `${url}/service/hr/TicketMessage?id=${commentId}`,
                {
                    headers: {
                        OrganisationAuthorizeKey,
                        Authorization: `Bearer ${token}`,
                    },
                }
            )
            const filtered = ticketData.comments.filter(
                (c) => c.id !== commentId
            )
            setTicketData((prev) => ({
                ...prev,
                comments: filtered,
            }))
            const updatedCards = cloneDeep(cards)
            updatedCards[`ticket-${ticketData.ticketId}`] = {
                ...updatedCards[`ticket-${ticketData.ticketId}`],
                numberOfMessages: filtered.length,
            }
            dispatch(updateCards(updatedCards))
            toast.success('Komenti u fshi me sukses!')
        } catch (err) {
            console.error('Gabim gjatë fshirjes së komentit:', err)
            toast.error('Nuk u fshi komenti!')
        }
    }

    const handleUpdateTicket = async () => {
        if (!editData.subjectID) return toast.error('Subject is required')
        if (!editData.statusID) return toast.error('Status is required')
        if (!editData.priorityID) return toast.error('Priority is required')

        try {
            const payload = {
                id: editData.id,
                subjectID: Number(editData.subjectID),
                statusID: Number(editData.statusID),
                priorityID: Number(editData.priorityID),
                title: editData.title,
                description: editData.description,
                category: editData.category,
            }

            await axios.put(`${url}/service/hr/Ticket`, payload, {
                headers: {
                    OrganisationAuthorizeKey,
                    'Content-Type': 'application/json',
                },
            })

            await getTicketDetail()
            setHasUpdated(true)
            setIsEdit(false)
            toast.success('Ticket u përditësua me sukses')
        } catch (err) {
            console.error(err.response?.data || err)
            toast.error(
                err.response?.data?.message ||
                    'Gabim gjatë përditësimit të ticket'
            )
        }
    }

    const currentStatus = statusList.find((s) => s.id === editData.statusID)
    const currentPriority = priorityList.find(
        (p) => p.id === editData.priorityID
    )

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {loading ? (
                <div className="flex justify-center items-center min-h-[400px]">
                    <Spinner size={40} />
                </div>
            ) : (
                <>
                    {/* Header with gradient background */}
                    <div className="bg-gradient-to-r from-indigo-50 to-blue-50 px-6 py-5 border-b border-gray-100">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Badge
                                    className="h-2 w-2 rounded-full"
                                    innerClass={
                                        currentStatus?.color?.replace(
                                            '#',
                                            'bg-['
                                        ) || 'bg-gray-400'
                                    }
                                />
                                <h2 className="text-lg font-bold text-gray-800">
                                    {isEdit ? (
                                        <Input
                                            size="sm"
                                            value={editData.title}
                                            className="font-semibold"
                                            onChange={(e) =>
                                                setEditData({
                                                    ...editData,
                                                    title: e.target.value,
                                                })
                                            }
                                        />
                                    ) : (
                                        ticketData.name || 'Untitled Ticket'
                                    )}
                                </h2>
                            </div>
                            <div className="flex items-center gap-2">
                                <Tooltip title="Delete ticket">
                                    <Button
                                        variant="plain"
                                        size="sm"
                                        shape="circle"
                                        onClick={handleDelete}
                                        icon={
                                            <HiOutlineTrash className="text-red-500" />
                                        }
                                        loading={isDeleting}
                                    />
                                </Tooltip>
                            </div>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                            Ticket ID:{' '}
                            {ticketId?.replace('ticket-', '') || 'N/A'}
                        </p>
                    </div>

                    <div className="p-6 max-h-[70vh] overflow-y-auto custom-scroll">
                        {/* Two-column layout for main info */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Left column - Main content */}
                            <div className="lg:col-span-2 space-y-6">
                                {/* Subject & Category in a modern card */}
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                                                Subject
                                            </label>
                                            {!isEdit ? (
                                                <Tag className="bg-white border border-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm">
                                                    {editData.subjectName ||
                                                        '—'}
                                                </Tag>
                                            ) : (
                                                <Select
                                                    placeholder="Search subject..."
                                                    options={subjectOptions}
                                                    value={
                                                        editData.subjectID
                                                            ? {
                                                                  value: editData.subjectID,
                                                                  label: editData.subjectName,
                                                              }
                                                            : null
                                                    }
                                                    onInputChange={
                                                        fetchSubjectOptions
                                                    }
                                                    onChange={
                                                        handleSubjectChange
                                                    }
                                                    loading={isSubjectLoading}
                                                    className="w-full"
                                                />
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                                                Category
                                            </label>
                                            {!isEdit ? (
                                                <Tag className="bg-white border border-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm">
                                                    {editData.category || '—'}
                                                </Tag>
                                            ) : (
                                                <Input
                                                    value={editData.category}
                                                    onChange={(e) =>
                                                        setEditData({
                                                            ...editData,
                                                            category:
                                                                e.target.value,
                                                        })
                                                    }
                                                    placeholder="e.g., Bug, Feature, Support"
                                                    className="w-full"
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Description */}
                                <div>
                                    <div className="flex items-center gap-2 mb-3">
                                        <HiOutlineClipboardList className="text-gray-400" />
                                        <h3 className="text-sm font-semibold text-gray-700">
                                            Description
                                        </h3>
                                    </div>
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        {isEdit ? (
                                            <Input
                                                textArea
                                                rows={5}
                                                value={editData.description}
                                                onChange={(e) =>
                                                    setEditData({
                                                        ...editData,
                                                        description:
                                                            e.target.value,
                                                    })
                                                }
                                                placeholder="Describe the issue or request..."
                                                className="w-full"
                                            />
                                        ) : (
                                            <p className="text-gray-700 leading-relaxed">
                                                {ticketData.description ||
                                                    'No description provided.'}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Comments Section */}
                                <div>
                                    <div className="flex items-center gap-2 mb-4">
                                        <HiOutlineChatAlt className="text-gray-400" />
                                        <h3 className="text-sm font-semibold text-gray-700">
                                            Comments (
                                            {ticketData?.comments?.length || 0})
                                        </h3>
                                    </div>
                                    <div className="space-y-4">
                                        {ticketData?.comments?.map(
                                            (comment) => (
                                                <div
                                                    key={comment.id}
                                                    className="flex gap-3 group"
                                                >
                                                    <Avatar
                                                        shape="circle"
                                                        src={comment.src}
                                                        size={32}
                                                    />
                                                    <div className="flex-1 bg-gray-50 rounded-lg p-3">
                                                        <div className="flex items-center justify-between mb-1">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-semibold text-sm text-gray-800">
                                                                    {
                                                                        comment.name
                                                                    }
                                                                </span>
                                                                <span className="text-xs text-gray-400">
                                                                    {dayjs(
                                                                        comment.date
                                                                    ).format(
                                                                        'DD MMM YYYY, h:mm A'
                                                                    )}
                                                                </span>
                                                            </div>
                                                            <Button
                                                                variant="plain"
                                                                size="xs"
                                                                shape="circle"
                                                                icon={
                                                                    <HiOutlineTrash className="text-gray-400 group-hover:text-red-500" />
                                                                }
                                                                onClick={() =>
                                                                    deleteComment(
                                                                        comment.id
                                                                    )
                                                                }
                                                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                                                            />
                                                        </div>
                                                        <p className="text-sm text-gray-700">
                                                            {comment.message}
                                                        </p>
                                                    </div>
                                                </div>
                                            )
                                        )}
                                        {/* New comment input */}
                                        <div className="flex gap-3 mt-4">
                                            <Avatar
                                                shape="circle"
                                                src="/img/avatars/thumb-1.jpg"
                                                size={32}
                                            />
                                            <div className="flex-1">
                                                <Input
                                                    ref={commentInput}
                                                    placeholder="Write a comment..."
                                                    suffix={
                                                        <div
                                                            onClick={
                                                                submitComment
                                                            }
                                                            className="cursor-pointer text-indigo-600 font-semibold text-sm hover:text-indigo-700"
                                                        >
                                                            Send
                                                        </div>
                                                    }
                                                    className="bg-gray-50 border-gray-200"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right column */}
                            <div className="space-y-6">
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                                        Details
                                    </h3>
                                    <div className="space-y-4">
                                        {/* Priority Row */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Priority
                                            </label>
                                            {!isEdit ? (
                                                ticketData.priority && (
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className="h-2 w-2 rounded-full"
                                                            style={{
                                                                backgroundColor:
                                                                    ticketData
                                                                        .priority
                                                                        .color,
                                                            }}
                                                        />
                                                        <span className="text-sm font-medium">
                                                            {
                                                                ticketData
                                                                    .priority
                                                                    .priority
                                                            }
                                                        </span>
                                                    </div>
                                                )
                                            ) : (
                                                <Dropdown
                                                    placement="bottom-start"
                                                    renderTitle={
                                                        <Button
                                                            size="sm"
                                                            variant="plain"
                                                            className="flex items-center gap-2 border border-gray-200 rounded-md px-3 py-1 w-full justify-start"
                                                        >
                                                            {currentPriority && (
                                                                <span
                                                                    className="h-2 w-2 rounded-full"
                                                                    style={{
                                                                        backgroundColor:
                                                                            currentPriority.color,
                                                                    }}
                                                                />
                                                            )}
                                                            <span>
                                                                {currentPriority?.priority ||
                                                                    'Select priority'}
                                                            </span>
                                                        </Button>
                                                    }
                                                >
                                                    {priorityList.map((p) => (
                                                        <Dropdown.Item
                                                            key={p.id}
                                                            onSelect={() =>
                                                                setEditData({
                                                                    ...editData,
                                                                    priorityID:
                                                                        p.id,
                                                                })
                                                            }
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <span
                                                                    className="h-2 w-2 rounded-full"
                                                                    style={{
                                                                        backgroundColor:
                                                                            p.color,
                                                                    }}
                                                                />
                                                                {p.priority}
                                                            </div>
                                                        </Dropdown.Item>
                                                    ))}
                                                </Dropdown>
                                            )}
                                        </div>

                                        {/* Status Row */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Status
                                            </label>
                                            {!isEdit ? (
                                                ticketData.status && (
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className="h-2 w-2 rounded-full"
                                                            style={{
                                                                backgroundColor:
                                                                    ticketData
                                                                        .status
                                                                        .color,
                                                            }}
                                                        />
                                                        <span className="text-sm font-medium">
                                                            {
                                                                ticketData
                                                                    .status
                                                                    .status
                                                            }
                                                        </span>
                                                    </div>
                                                )
                                            ) : (
                                                <Dropdown
                                                    placement="bottom-start"
                                                    renderTitle={
                                                        <Button
                                                            size="sm"
                                                            variant="plain"
                                                            className="flex items-center gap-2 border border-gray-200 rounded-md px-3 py-1 w-full justify-start"
                                                        >
                                                            {currentStatus && (
                                                                <span
                                                                    className="h-2 w-2 rounded-full"
                                                                    style={{
                                                                        backgroundColor:
                                                                            currentStatus.color,
                                                                    }}
                                                                />
                                                            )}
                                                            <span>
                                                                {currentStatus?.status ||
                                                                    'Select status'}
                                                            </span>
                                                        </Button>
                                                    }
                                                >
                                                    {filteredStatusList.map(
                                                        (s) => (
                                                            <Dropdown.Item
                                                                key={s.id}
                                                                onSelect={() =>
                                                                    setEditData(
                                                                        {
                                                                            ...editData,
                                                                            statusID:
                                                                                s.id,
                                                                        }
                                                                    )
                                                                }
                                                            >
                                                                <div className="flex items-center gap-2">
                                                                    <span
                                                                        className="h-2 w-2 rounded-full"
                                                                        style={{
                                                                            backgroundColor:
                                                                                s.color,
                                                                        }}
                                                                    />
                                                                    {s.status}
                                                                </div>
                                                            </Dropdown.Item>
                                                        )
                                                    )}
                                                </Dropdown>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Assigned to */}
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                            Assigned to
                                        </h3>
                                        {boardMembers.length !==
                                            ticketData.members?.length && (
                                            <Dropdown
                                                renderTitle={<AddMoreMember />}
                                            >
                                                {boardMembers.map(
                                                    (member) =>
                                                        !ticketData.members?.some(
                                                            (m) =>
                                                                m.id ===
                                                                member.id
                                                        ) && (
                                                            <Dropdown.Item
                                                                onSelect={
                                                                    onAddMemberClick
                                                                }
                                                                eventKey={
                                                                    member.id
                                                                }
                                                                key={
                                                                    member.name
                                                                }
                                                            >
                                                                <div className="flex items-center gap-2">
                                                                    <Avatar
                                                                        shape="circle"
                                                                        size={
                                                                            22
                                                                        }
                                                                        src={
                                                                            member.img
                                                                        }
                                                                    >
                                                                        {member.name
                                                                            ?.charAt(
                                                                                0
                                                                            )
                                                                            .toUpperCase()}
                                                                    </Avatar>
                                                                    <span className="text-sm">
                                                                        {
                                                                            member.name
                                                                        }
                                                                    </span>
                                                                </div>
                                                            </Dropdown.Item>
                                                        )
                                                )}
                                            </Dropdown>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {ticketData.members?.map(
                                            (member, index) => (
                                                <Tooltip
                                                    key={member.id || index}
                                                    title={member.name}
                                                >
                                                    <Avatar
                                                        shape="circle"
                                                        size={32}
                                                        className="bg-gradient-to-br from-indigo-500 to-blue-500 text-white font-medium"
                                                    >
                                                        {member.name
                                                            ?.split(' ')
                                                            .map((n) => n[0])
                                                            .join('')
                                                            .toUpperCase()
                                                            .slice(0, 2)}
                                                    </Avatar>
                                                </Tooltip>
                                            )
                                        )}
                                    </div>
                                    {(!ticketData.members ||
                                        ticketData.members.length === 0) && (
                                        <p className="text-xs text-gray-400 mt-2">
                                            No assignees yet
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer actions */}
                    <div className="border-t border-gray-100 px-6 py-4 bg-gray-50 flex justify-end gap-3">
                        <Button
                            size="sm"
                            variant="plain"
                            onClick={handleTicketClose}
                            className="text-gray-600 hover:text-gray-800"
                        >
                            Cancel
                        </Button>
                        {!isEdit ? (
                            <Button
                                variant="solid"
                                size="sm"
                                onClick={() => setIsEdit(true)}
                                icon={<MdEdit size={14} />}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white "
                            >
                                Edit Ticket
                            </Button>
                        ) : (
                            <Button
                                variant="solid"
                                size="sm"
                                onClick={handleUpdateTicket}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white"
                            >
                                Save Changes
                            </Button>
                        )}
                    </div>
                </>
            )}
        </div>
    )
}

export default TicketContent
