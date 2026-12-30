import React, { useEffect, useMemo, useState } from 'react'
import { AdaptableCard, DataTable } from 'components/shared'
import { Input, Button, Spinner, Avatar } from 'components/ui'
import { useSelector } from 'react-redux'
import { jwtDecode } from 'jwt-decode'
import axios from 'axios'
import { Breadcrumb, DatePicker, Select, Tag, Tooltip } from 'antd'
import { debounce } from 'lodash'
import dayjs from 'dayjs'
import { Search, ChevronDown, ChevronUp } from 'lucide-react'
import { FiFilter } from 'react-icons/fi'
import { Link } from 'react-router-dom'
// import EmptyPage from 'views/emptyPage/EmptyPage'
import { CiFlag1 } from 'react-icons/ci'
import { IoMdFlag } from 'react-icons/io'
import EmptyPage from 'emptyPage/EmptyPage'

const Ticket = () => {
    const url = process.env.REACT_APP_API_URL
    const imgurl = process.env.REACT_APP_API_STORAGE_URL
    const token = useSelector((state) => state.auth.session.token)
    const decodedToken = jwtDecode(token)
    const OrganisationAuthorizeKey = decodedToken?.CoreOrganisationID
    const dateFormat = decodedToken?.DateFormat?.toUpperCase() || 'DD/MM/YYYY'

    const [loading, setLoading] = useState(true)
    const [ticketData, setTicketData] = useState([])
    const [pageIndex, setPageIndex] = useState(1)
    const [pageSize, setPageSize] = useState(10)

    const [inputValue, setInputValue] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [loadingInput, setLoadingInput] = useState(false)

    const [isOpen, setIsOpen] = useState(false)

    const [teamID, setTeamID] = useState(undefined)
    const [employeeID, setEmployeeID] = useState(undefined)
    const [showClosed, setShowClosed] = useState(false)
    const [status, setStatus] = useState([])
    const [priority, setPriority] = useState([])

    const [subjectOptions, setSubjectOptions] = useState([])
    const [teamOptions, setTeamOptions] = useState([])
    const [employeeOptions, setEmployeeOptions] = useState([])
    const [statusOptions, setStatusOptions] = useState([])
    const [priorityOptions, setPriorityOptions] = useState([])
    const [dateRange, setDateRange] = useState(null)
    const [subjectID, setSubjectID] = useState(null)

    const [subjectSearch, setSubjectSearch] = useState('')
    const [subjectLoading, setSubjectLoading] = useState(false)

    const debouncedUpdateSearch = useMemo(
        () => debounce((value) => setSearchTerm(value), 800),
        []
    )

    const handleSearchChange = (e) => {
        const value = e.target.value
        setInputValue(value)
        setPageIndex(1)

        if (!value) {
            debouncedUpdateSearch.cancel()
            setSearchTerm('')
            setLoadingInput(false)
            return
        }

        setLoadingInput(true)
        debouncedUpdateSearch(value)
    }

    const fetchSubjectOptions = useMemo(
        () =>
            debounce(async (inputValue) => {
                if (!inputValue) {
                    setSubjectOptions([])
                    return
                }

                setSubjectLoading(true)

                try {
                    const response = await axios.get(
                        `${url}/service/Subject/search?type=all&value=${inputValue}`,
                        {
                            headers: { OrganisationAuthorizeKey },
                        }
                    )

                    const formatted = (response.data || []).map((item) => ({
                        value: item.id,
                        label: item.name,
                        data: item,
                    }))

                    setSubjectOptions(formatted)
                } catch (error) {
                    console.error('Error fetching subjects:', error)
                } finally {
                    setSubjectLoading(false)
                }
            }, 500),
        [url, OrganisationAuthorizeKey]
    )

    useEffect(() => {
        return () => {
            fetchSubjectOptions.cancel()
        }
    }, [fetchSubjectOptions])

    const fetchTeams = async () => {
        try {
            const res = await axios.get(`${url}/service/hr/Team`, {
                headers: { OrganisationAuthorizeKey },
            })

            const teams = res.data || []

            setTeamOptions(
                teams.map((team) => ({
                    value: team.id,
                    label: team.name,
                }))
            )

            const employees = teams.flatMap((team) =>
                (team.members || []).map((member) => ({
                    value: member.employee,
                    label: `${member.employee}`,
                    teamID: team.id,
                }))
            )

            setEmployeeOptions(employees)
        } catch (err) {
            console.error(err)
        }
    }

    const fetchStatuses = async () => {
        try {
            const res = await axios.get(`${url}/service/hr/TicketStatus`, {
                headers: { OrganisationAuthorizeKey },
            })

            setStatusOptions(
                (res.data || []).map((item) => ({
                    value: item.id,
                    label: item.statusEng || item.status,
                    color: item.color,
                    code: item.code,
                }))
            )
        } catch (error) {
            console.error('Error fetching statuses:', error)
        }
    }

    const fetchPriorities = async () => {
        try {
            const res = await axios.get(`${url}/service/hr/TicketPriority`, {
                headers: { OrganisationAuthorizeKey },
            })

            setPriorityOptions(
                (res.data || []).map((item) => ({
                    value: item.id,
                    label: item.priorityEng || item.priority,
                    color: item.color,
                    code: item.code,
                }))
            )
        } catch (error) {
            console.error('Error fetching priorities:', error)
        }
    }

    const fetchData = async () => {
        try {
            setLoading(true)

            const params = {
                pageNumber: pageIndex,
                pageSize,
                showClosed,
            }

            if (dateRange?.[0]) {
                params.from = dayjs(dateRange[0]).format('YYYY-MM-DD')
            }

            if (dateRange?.[1]) {
                params.to = dayjs(dateRange[1]).format('YYYY-MM-DD')
            }

            if (searchTerm?.trim()) {
                params.search = searchTerm.trim()
            }

            if (subjectID) {
                params.subject = subjectID
            }

            if (teamID) {
                params.team = teamID
            }

            if (employeeID) {
                params.employee = employeeID
            }

            if (status?.length) {
                params.status = status
            }

            if (priority?.length) {
                params.priority = priority
            }

            const response = await axios.get(`${url}/service/hr/Ticket`, {
                headers: {
                    OrganisationAuthorizeKey,
                    Authorization: `Bearer ${token}`,
                },
                params,
                paramsSerializer: (params) => {
                    const searchParams = new URLSearchParams()

                    Object.keys(params).forEach((key) => {
                        const value = params[key]

                        if (Array.isArray(value)) {
                            value.forEach((v) => searchParams.append(key, v))
                        } else if (
                            value !== undefined &&
                            value !== null &&
                            value !== ''
                        ) {
                            searchParams.append(key, value)
                        }
                    })

                    return searchParams.toString()
                },
            })

            setTicketData(response.data)
        } catch (error) {
            console.error('Error fetching tickets:', error)
        } finally {
            setLoading(false)
            setLoadingInput(false)
        }
    }

    useEffect(() => {
        fetchTeams()
        fetchStatuses()
        fetchPriorities()
    }, [])

    useEffect(() => {
        fetchData()
    }, [pageIndex, pageSize, searchTerm])

    const resetFilters = () => {
        setDateRange(null)
        setSubjectID(null)
        setTeamID(null)
        setEmployeeID(null)
        setShowClosed(false)
        setStatus([])
        setPriority([])
        setInputValue('')
        setSearchTerm('')
        setPageIndex(1)
    }

    const hexToRgba = (hex, alpha = 0.15) => {
        if (!hex) return `rgba(59, 130, 246, ${alpha})`

        let cleanHex = hex.replace('#', '')

        if (cleanHex.length === 3) {
            cleanHex = cleanHex
                .split('')
                .map((char) => char + char)
                .join('')
        }

        const r = parseInt(cleanHex.substring(0, 2), 16)
        const g = parseInt(cleanHex.substring(2, 4), 16)
        const b = parseInt(cleanHex.substring(4, 6), 16)

        return `rgba(${r}, ${g}, ${b}, ${alpha})`
    }

    const columns = useMemo(
        () => [
            {
                header: 'ID',
                accessorKey: 'id',
                width: '5%',
            },
            {
                header: 'Subjekti',
                accessorKey: 'subject.name',
                width: '18%',
                cell: ({ row }) => {
                    const subject = row.original.subject
                    return (
                        <div className="flex items-center gap-2">
                            <Avatar
                                size={30}
                                shape="circle"
                                src={
                                    subject?.profileImagePath
                                        ? `${imgurl?.replace(/\/$/, '')}${
                                              subject.profileImagePath
                                          }`
                                        : undefined
                                }
                            >
                                {subject?.name?.charAt(0)}
                            </Avatar>
                            <span>{subject?.name || '-'}</span>
                        </div>
                    )
                },
            },
            {
                header: 'Shifra',
                accessorKey: 'number',
                width: '10%',
                cell: ({ row }) => (
                    <Link
                        to={`/ticket/${row.original.id}`}
                        className="text-blue-600 hover:underline"
                    >
                        {row.original.number}
                    </Link>
                ),
            },
            {
                header: 'Title',
                accessorKey: 'title',
                width: '18%',
            },
            {
                header: 'status',
                accessorKey: 'status.status',
                width: '10%',
                cell: ({ row }) => {
                    const item = row.original.status
                    return (
                        <Tag
                            style={{
                                backgroundColor: hexToRgba(item?.color, 0.15),
                                color: item?.color || '#1677ff',
                                border: 'none',
                            }}
                        >
                            {item?.statusEng || item?.status || '-'}
                        </Tag>
                    )
                },
            },
            {
                header: 'Priority',
                accessorKey: 'priority.priority',
                width: '10%',
                cell: ({ row }) => {
                    const item = row.original.priority
                    return (
                        <Tag
                            style={{
                                backgroundColor: hexToRgba(item?.color, 0.15),
                                color: item?.color || '#fa8c16',
                                // color: '#4b5563',
                                border: 'none',
                            }}
                        >
                            {item?.priorityEng || item?.priority || '-'}
                        </Tag>
                    )
                },
            },
            {
                header: 'team',
                accessorKey: 'team',
                width: '8%',
                cell: ({ row }) => row.original.team || '-',
            },
            {
                header: 'employee',
                accessorKey: 'employee',
                width: '9%',
                cell: ({ row }) => row.original.employee || '-',
            },
            {
                header: 'createdAt',
                accessorKey: 'createdAt',
                width: '12%',
                cell: ({ row }) =>
                    row.original.createdAt
                        ? dayjs(row.original.createdAt).format(
                              `${dateFormat} HH:mm`
                          )
                        : '-',
            },
            {
                header: 'closed',
                accessorKey: 'markAsClosedAt',
                width: '8%',
                cell: ({ row }) => {
                    const closedAt = row.original.markAsClosedAt

                    if (!closedAt) {
                        return (
                            <div className="flex items-center justify-center h-full">
                                <Tooltip title="Open">
                                    <CiFlag1
                                        size={18}
                                        // style={{ color: '#22c55e' }}
                                    />
                                </Tooltip>
                            </div>
                        )
                    }

                    return (
                        <div className="flex items-center justify-center h-full">
                            <Tooltip
                                title={dayjs(closedAt).format(
                                    `${dateFormat} HH:mm`
                                )}
                            >
                                <CiFlag1
                                    size={18}
                                    style={{
                                        color: '#22c55e',
                                        cursor: 'pointer',
                                    }}
                                />
                            </Tooltip>
                        </div>
                    )
                },
            },
        ],
        [url, dateFormat]
    )

    return (
        <AdaptableCard className="h-full bg-gray" bodyClass="h-full">
            <div>
                <header className="mb-6 border-b pb-3 flex justify-between items-center">
                    <div>
                        {/* <Breadcrumb
                            className="text-sm text-gray-600 mb-2"
                            items={[
                                {
                                    title: (
                                        <Link to="/home">faqja-kryesore</Link>
                                    ),
                                },
                                {
                                    title: <Link to="/ticket">Ticket</Link>,
                                },
                            ]}
                        /> */}

                        <h3 className="font-bold m-0">Tickets</h3>
                        {/* <span className="font-thin">ManageTickets</span> */}
                    </div>
                    <div>
                        <Link to="/addticket">
                            <Button size="sm" variant="solid" color="gray-900">
                                Add Ticket
                            </Button>
                        </Link>
                    </div>
                </header>

                <div className="w-full mb-2 border bg-white rounded-lg">
                    <div className="px-4 py-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <Input
                                size="sm"
                                placeholder="Search..."
                                value={inputValue}
                                onChange={handleSearchChange}
                                allowClear
                                suffix={
                                    loadingInput ? (
                                        <Spinner
                                            visible={loadingInput}
                                            size={20}
                                        />
                                    ) : null
                                }
                                className="max-w-xs rounded-lg"
                            />

                            <button
                                type="button"
                                onClick={() => setIsOpen((prev) => !prev)}
                                className={`flex items-center gap-2 px-3 py-1 text-sm font-semibold rounded-md border transition-all ${
                                    isOpen
                                        ? 'bg-gray-100 border-gray-300 text-gray-900'
                                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                }`}
                            >
                                <FiFilter size={18} />
                                {isOpen ? (
                                    <ChevronUp size={16} />
                                ) : (
                                    <ChevronDown size={16} />
                                )}
                            </button>
                        </div>
                    </div>

                    {isOpen && (
                        <div className="border-b border-t border-gray-100">
                            <div className="px-4 py-3 space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <div>
                                        <label className="text-[11px] font-bold tracking-wider text-gray-500 ml-1">
                                            interval
                                        </label>
                                        <DatePicker.RangePicker
                                            value={dateRange}
                                            onChange={(value) =>
                                                setDateRange(value)
                                            }
                                            className="w-full"
                                            format="YYYY-MM-DD"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-[11px] font-bold tracking-wider text-gray-500 ml-1">
                                            subject
                                        </label>
                                        <Select
                                            className="w-full"
                                            value={subjectID}
                                            onChange={(value) => {
                                                setSubjectID(value)
                                                if (!value) {
                                                    setSubjectOptions([])
                                                    setSubjectSearch('')
                                                }
                                            }}
                                            onSearch={(value) => {
                                                setSubjectSearch(value)
                                                fetchSubjectOptions(value)
                                            }}
                                            options={subjectOptions}
                                            loading={subjectLoading}
                                            allowClear
                                            showSearch
                                            filterOption={false}
                                            placeholder={'SearchSubject'}
                                        />
                                    </div>

                                    <div>
                                        <label className="text-[11px] font-bold tracking-wider text-gray-500 ml-1">
                                            team
                                        </label>
                                        <Select
                                            className="w-full"
                                            value={teamID}
                                            onChange={(val) => {
                                                setTeamID(val)
                                                setEmployeeID(null)
                                            }}
                                            options={teamOptions}
                                            allowClear
                                            placeholder={'SelectTeam'}
                                        />
                                    </div>

                                    <div>
                                        <label className="text-[11px] font-bold tracking-wider text-gray-500 ml-1">
                                            employee
                                        </label>
                                        <Select
                                            className="w-full"
                                            value={employeeID}
                                            onChange={setEmployeeID}
                                            options={
                                                teamID
                                                    ? employeeOptions.filter(
                                                          (emp) =>
                                                              emp.teamID ===
                                                              teamID
                                                      )
                                                    : employeeOptions
                                            }
                                            allowClear
                                            placeholder={'select-employee'}
                                        />
                                    </div>

                                    <div>
                                        <label className="text-[11px] font-bold tracking-wider text-gray-500 ml-1">
                                            Statusi
                                        </label>
                                        <Select
                                            mode="multiple"
                                            className="w-full"
                                            value={status}
                                            onChange={setStatus}
                                            options={statusOptions}
                                            allowClear
                                            placeholder={'select-status'}
                                        />
                                    </div>

                                    <div>
                                        <label className="text-[11px] font-bold tracking-wider text-gray-500 ml-1">
                                            Priority
                                        </label>
                                        <Select
                                            mode="multiple"
                                            className="w-full"
                                            value={priority}
                                            onChange={setPriority}
                                            options={priorityOptions}
                                            allowClear
                                            placeholder={'SelectPriority'}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-2">
                                    {/* <div className="flex items-center gap-2">
                    <input
                      id="showClosed"
                      type="checkbox"
                      checked={showClosed}
                      onChange={(e) => setShowClosed(e.target.checked)}
                    />
                    <label
                      htmlFor="showClosed"
                      className="text-sm text-gray-700"
                    >
                      Show closed
                    </label>
                  </div> */}

                                    <div className="flex items-center gap-3">
                                        <Button onClick={resetFilters}>
                                            Reset
                                        </Button>
                                        <Button
                                            type="primary"
                                            onClick={() => {
                                                setPageIndex(1)
                                                fetchData()
                                            }}
                                            icon={<Search size={16} />}
                                        >
                                            applyFilters
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {loading ? (
                    <div className="flex justify-center mt-40 flex-col items-center">
                        <Spinner visible={loading} size={50} />
                        <span>Processing data...</span>
                    </div>
                ) : ticketData?.data?.length === 0 ? (
                    <EmptyPage message="Nuk u gjet asnjë tiketë." />
                ) : (
                    <DataTable
                        columns={columns}
                        data={ticketData?.data || []}
                        loading={loading}
                        onPaginationChange={setPageIndex}
                        onSelectChange={(value) => {
                            setPageSize(value)
                            setPageIndex(1)
                        }}
                        pagingData={{
                            total: ticketData?.totalRecords || 0,
                            pageIndex: ticketData?.pageNumber || 1,
                            pageSize: ticketData?.pageSize || pageSize,
                        }}
                        pageSizes={[10, 25, 50, 100]}
                    />
                )}
            </div>
        </AdaptableCard>
    )
}

export default Ticket
