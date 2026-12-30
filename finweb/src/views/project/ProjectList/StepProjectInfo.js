import React, { useState, useEffect } from 'react'
import { Input, Select, Button, Spinner } from 'components/ui'
import axios from 'axios'
import { useSelector } from 'react-redux'
import { jwtDecode } from 'jwt-decode'
import toast from 'react-hot-toast'
import { DatePicker } from 'antd'
import dayjs from 'dayjs'
import { Input as AntdInput } from 'antd'
const { TextArea } = AntdInput

const Step1ProjectInfo = ({ setProjectInfo, onSubmit, loading }) => {
    const url = process.env.REACT_APP_API_URL

    const token = useSelector((s) => s.auth.session.token)
    const decoded = jwtDecode(token)
    const decodedToken = jwtDecode(token)
    const OrganisationAuthorizeKey = decoded?.CoreOrganisationID
    const dateFormat = decodedToken?.DateFormat.toUpperCase()
    const loggedUserID = parseInt(decoded?.nameid)

    const orgData = JSON.parse(localStorage.getItem('selectedOrganisation'))
    const organisationID = parseInt(orgData?.serviceUnitID)

    const [form, setForm] = useState({
        title: '',
        subTitle: '',
        description: '',
        leaderID: { value: loggedUserID, label: 'Loading...' },
        projectStatusID: null,
        plannedStart: null,
        plannedEnd: null,
        started: null,
    })

    const [users, setUsers] = useState([])
    const [statuses, setStatuses] = useState([])

    useEffect(() => {
        const load = async () => {
            try {
                const res = await axios.get(`${url}/service/LocalUser`, {
                    headers: { OrganisationAuthorizeKey },
                })
                setUsers(res.data)

                const current = res.data.find((u) => u.id === loggedUserID)
                setForm((f) => ({
                    ...f,
                    leaderID: current
                        ? {
                              value: current.id,
                              label: current.firstName + ' ' + current.lastName,
                          }
                        : f.leaderID,
                }))
            } catch {
                toast.error('Failed to load users')
            }
        }
        load()
    }, [])

    useEffect(() => {
        const load = async () => {
            try {
                const res = await axios.get(`${url}/service/hr/ProjectStatus`, {
                    headers: { OrganisationAuthorizeKey },
                })
                setStatuses(res.data)
            } catch {
                toast.error('Failed to load statuses')
            }
        }
        load()
    }, [])

    const handleNext = () => {
        if (!form.title) return toast.error('Title required')
        if (!form.leaderID) return toast.error('Leader required')
        if (!form.projectStatusID) return toast.error('Status required')
        if (!form.plannedStart) return toast.error('PlannedStart required')
        if (!form.plannedEnd) return toast.error('PlannedEnd required')

        const payload = {
            id: 0,
            organisationUnitID: organisationID,
            title: form.title,
            subTitle: form.subTitle,
            description: form.description,
            plannedStart: dayjs(form.plannedStart).toISOString(),
            plannedEnd: dayjs(form.plannedEnd).toISOString(),
            started: form.started ? dayjs(form.started).toISOString() : null,
            leaderID: form.leaderID.value,
            projectStatusID: form.projectStatusID.value,
            createdByID: loggedUserID,
        }

        setProjectInfo(payload)
        onSubmit(payload)
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border p-6 space-y-4 w-full">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block mb-1 font-medium">
                        Project Title
                    </label>
                    <AntdInput
                        size="large"
                        showCount
                        maxLength={150}
                        placeholder="Project Title"
                        value={form.title}
                        onChange={(e) =>
                            setForm({ ...form, title: e.target.value })
                        }
                    />
                </div>

                <div>
                    <label className="block mb-1 font-medium">Subtitle</label>
                    <AntdInput
                        size="large"
                        showCount
                        maxLength={150}
                        placeholder="Subtitle"
                        value={form.subTitle}
                        onChange={(e) =>
                            setForm({ ...form, subTitle: e.target.value })
                        }
                    />
                </div>
            </div>

            <div>
                <label className="block mb-1 font-medium">Description</label>
                <TextArea
                    size="large"
                    showCount
                    maxLength={550}
                    rows={4}
                    placeholder="Description"
                    value={form.description}
                    onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                    }
                />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block mb-1 font-medium">
                        Project Leader
                    </label>
                    <Select
                        value={form.leaderID}
                        onChange={(v) => setForm({ ...form, leaderID: v })}
                        options={users.map((u) => ({
                            value: u.id,
                            label: `${u.firstName} ${u.lastName}`,
                        }))}
                        placeholder="Select Leader"
                    />
                </div>

                <div>
                    <label className="block mb-1 font-medium">
                        Project Status
                    </label>
                    <Select
                        value={form.projectStatusID}
                        onChange={(v) =>
                            setForm({ ...form, projectStatusID: v })
                        }
                        options={statuses.map((s) => ({
                            value: s.id,
                            label: s.status,
                        }))}
                        placeholder="Select Status"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2   gap-4">
                <div>
                    <label className="block mb-1 font-medium">
                        Planned Start Date
                    </label>
                    <DatePicker
                        className="w-full"
                        size="large"
                        value={form.plannedStart}
                        onChange={(value) =>
                            setForm({ ...form, plannedStart: value })
                        }
                        format={dateFormat}
                    />
                </div>

                <div>
                    <label className="block mb-1 font-medium">
                        Planned End Date
                    </label>
                    <DatePicker
                        className="w-full"
                        size="large"
                        disabled={!form.plannedStart}
                        minDate={form.plannedStart}
                        value={form.plannedEnd}
                        onChange={(value) =>
                            setForm({ ...form, plannedEnd: value })
                        }
                        format={dateFormat}
                    />
                </div>

                {/* <div>
          <label className="block mb-1 font-medium">Actual Start Date</label>
          <DatePicker
            className="w-full"
            size="large"
            disabled={!form.plannedStart}
            minDate={form.plannedStart}
            value={form.started}
            onChange={(value) => {
              if (form.plannedStart && value && value < form.plannedStart) {
                toast.error(
                  'Actual Start Date cannot be earlier than Planned Start Date',
                );
                return;
              }
              setForm({ ...form, started: value });
            }}
          />
        </div> */}
            </div>

            <div className="flex justify-end pt-4 border-t mt-6">
                <Button variant="solid" onClick={handleNext} disabled={loading}>
                    {loading ? 'Saving...' : 'Next'}
                </Button>
            </div>
        </div>
    )
}

export default Step1ProjectInfo
