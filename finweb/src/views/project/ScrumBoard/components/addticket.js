import React, { useEffect, useState } from 'react'
import axios from 'axios'
import {
    Card,
    Button,
    Select,
    Input,
    Skeleton,
    Radio,
    Spinner,
} from 'components/ui'
// import { FormattedMessage, useIntl } from 'react-intl'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { Breadcrumb } from 'antd'
import { useSelector } from 'react-redux'
import { jwtDecode } from 'jwt-decode'
import useFetch from 'utils/hooks/useFetch'
import {
    User,
    Mail,
    Phone,
    MapPin,
    Fingerprint,
    ArrowUpRight,
    ArrowDownLeft,
    Hash,
} from 'lucide-react'
// import LicenseGuard from 'utils/hooks/LicenseGuard';
import TextArea from 'antd/es/input/TextArea'
import { Input as AntdInput } from 'antd'
import { debounce } from 'lodash'

const AddTicket = () => {
    const navigate = useNavigate()
    const url = process.env.REACT_APP_API_URL
    const token = useSelector((state) => state.auth.session.token)
    const decodedToken = jwtDecode(token)
    const OrganisationAuthorizeKey = decodedToken?.CoreOrganisationID
    const createdByID = parseInt(decodedToken?.nameid)

    const { data: userID } = useFetch(
        `${url}/service/LocalUser/core-user?id=${createdByID}`,
        { headers: { OrganisationAuthorizeKey } }
    )

    const { data: statusList, isLoading: statusLoading } = useFetch(
        `${url}/service/hr/TicketStatus`,
        {
            headers: { OrganisationAuthorizeKey },
        }
    )

    const { data: priorityList, isLoading: priorityLoading } = useFetch(
        `${url}/service/hr/TicketPriority`,
        {
            headers: { OrganisationAuthorizeKey },
        }
    )

    const { data: teamList, isLoading: teamLoading } = useFetch(
        `${url}/service/hr/Team`,
        {
            headers: { OrganisationAuthorizeKey },
        }
    )

    const [selectedSubject, setSelectedSubject] = useState(null)
    const [subjectCard, setSubjectCard] = useState(null)
    const [loadingSubjects, setLoadingSubjects] = useState(true)
    const [loadingCard, setLoadingCard] = useState(false)
    const [subjectOptions, setSubjectOptions] = useState([])
    const [isSubjectLoading, setIsSubjectLoading] = useState(false)
    // const { formatMessage } = useIntl()

    const fetchSubjectOptions = debounce(async (inputValue) => {
        if (!inputValue) {
            setSubjectOptions([])
            return
        }

        setIsSubjectLoading(true)
        try {
            const response = await axios.get(
                `${url}/service/Subject/search?type=all&value=${inputValue}`,
                { headers: { OrganisationAuthorizeKey } }
            )

            const formatted = response.data.map((item) => ({
                value: item.id,
                label: item.name,
                data: item,
            }))

            setSubjectOptions(formatted)
        } catch (e) {
            console.error(e)
        } finally {
            setIsSubjectLoading(false)
        }
    }, 500)

    const [formData, setFormData] = useState({
        subjectID: null,
        statusID: 1,
        priorityID: 1,
        assignForTeamID: null,
        createdByID: null,
        title: '',
        description: '',
        category: '',
    })

    const handleSubjectChange = async (option) => {
        const subject = option?.data
        if (!subject) {
            setSelectedSubject(null)
            setSubjectCard(null)
            setFormData((prev) => ({ ...prev, subjectID: null }))
            return
        }

        setSelectedSubject(subject)
        setFormData((prev) => ({ ...prev, subjectID: subject.id }))
        setLoadingCard(true)

        try {
            const res = await axios.get(
                `${url}/service/SubjectCard/id?id=${subject.id}`,
                {
                    headers: { OrganisationAuthorizeKey },
                }
            )
            setSubjectCard(res.data)
        } catch {
            toast.error('Gabim gjatë marrjes së detajeve të subjektit.')
            setSubjectCard(null)
        } finally {
            setLoadingCard(false)
        }
    }

    useEffect(() => {
        if (userID) {
            setFormData((prev) => ({ ...prev, createdByID: userID }))
        }
    }, [userID])

    const handleSubmit = async () => {
        if (!formData.title.trim())
            return toast.error('Titulli është i detyrueshëm!')

        // if (!formData.subjectID) return toast.error('Zgjidh një subjekt!');

        try {
            await axios.post(`${url}/service/hr/Ticket`, formData, {
                headers: {
                    OrganisationAuthorizeKey,
                    'Content-Type': 'application/json',
                },
            })
            toast.success('Ticket u krijua me sukses!')
            navigate('/ticket')
        } catch {
            toast.error('Gabim gjatë krijimit të ticketit.')
        }
    }

    return (
        <div className="">
            <Card className="rounded-2xl bg-white">
                {/* <header className="border-b pb-6 mb-8">
                    <Breadcrumb
                        items={[
                            {
                                title: (
                                    <Link to="/home">
                                        <FormattedMessage id="faqja-kryesore" />
                                    </Link>
                                ),
                            },
                            {
                                title: (
                                    <Link to="/ticket">
                                        <FormattedMessage id="Ticket" />
                                    </Link>
                                ),
                            },
                            { title: <FormattedMessage id="AddTicket" /> },
                        ]}
                    />
                    <h2 className="font-bold text-2xl m-0">
                        <FormattedMessage id="AddTicket" />
                    </h2>
                    <p className="text-gray-600">
                        <FormattedMessage id="AddTicket" />
                    </p>
                </header> */}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-7">
                        <div>
                            <label className="block text-lg font-semibold mb-3">
                                {/* <FormattedMessage id="subjects" /> */}
                                Subjects
                                {/* <span className="text-red-500">*</span> */}
                            </label>
                            <Select
                                // placeholder={formatMessage({ id: 'search' })}
                                placeholder="search"
                                options={subjectOptions}
                                value={subjectOptions.find(
                                    (x) => x.id === formData.subjectID
                                )}
                                onInputChange={fetchSubjectOptions}
                                onChange={handleSubjectChange}
                                loading={isSubjectLoading}
                                className="w-full"
                            />

                            {/* {selectedSubject && (
                <div className="mt-3 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                  <p className="font-medium text-indigo-900">
                    Zgjedhur: <strong>{selectedSubject.name}</strong>
                    {selectedSubject.uniqueNumber &&
                      ` • NUI: ${selectedSubject.uniqueNumber}`}
                  </p>
                </div>
              )} */}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block font-medium mb-2">
                                    {/* <FormattedMessage id="Title" />{' '} */}
                                    Title
                                    <span className="text-red-500">*</span>
                                </label>
                                <AntdInput
                                    size="large"
                                    showCount
                                    maxLength={150}
                                    placeholder="Shkruaj titullin"
                                    value={formData.title}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            title: e.target.value,
                                        })
                                    }
                                />
                            </div>
                            <div>
                                <label className="block font-medium mb-2">
                                    {/* <FormattedMessage id="Statusi" /> */}
                                    Statusi
                                </label>

                                {statusLoading ? (
                                    <Skeleton active />
                                ) : (
                                    <Radio.Group
                                        value={formData?.statusID}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                statusID: e.target.value,
                                            })
                                        }
                                    >
                                        {statusList
                                            ?.filter((f) =>
                                                ['NEW', 'INPR', 'RES'].includes(
                                                    f?.code
                                                )
                                            )
                                            ?.map((s) => (
                                                <Radio
                                                    key={s.id}
                                                    value={s.id}
                                                    className="block mt-2"
                                                >
                                                    <span className="flex items-center gap-2">
                                                        {s.status}
                                                    </span>
                                                </Radio>
                                            ))}
                                    </Radio.Group>
                                )}
                            </div>

                            <div>
                                <label className="block font-medium mb-2">
                                    {/* <FormattedMessage id="category" /> */}
                                    Category
                                </label>
                                <AntdInput
                                    size="large"
                                    showCount
                                    maxLength={150}
                                    // placeholder={formatMessage({
                                    //     id: 'ShkruajKategorine',
                                    // })}
                                    placeholder="Shkruaj Kategorine"
                                    value={formData.category}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            category: e.target.value,
                                        })
                                    }
                                />
                            </div>

                            {/* <div>
                <label className="block font-medium mb-2">Status</label>

                <Radio.Group
                  value={formData.statusID}
                  onChange={(val) =>
                    setFormData({ ...formData, statusID: val })
                  }
                >
                  {statusList.map((s) => (
                    <Radio key={s.value} value={s.value} className="block mt-2">
                      <span className="flex items-center gap-2">
                        {s.color && (
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: s.color }}
                          ></span>
                        )}
                        {s.label}
                      </span>
                    </Radio>
                  ))}
                </Radio.Group>
              </div> */}

                            <div>
                                <label className="block font-medium mb-2">
                                    {/* <FormattedMessage id="Priority" /> */}
                                    Priority
                                </label>
                                {priorityLoading ? (
                                    <Skeleton active />
                                ) : (
                                    <Radio.Group
                                        value={formData?.priorityID}
                                        onChange={(val) =>
                                            setFormData({
                                                ...formData,
                                                priorityID: val,
                                            })
                                        }
                                    >
                                        {priorityList?.map((p) => (
                                            <Radio
                                                key={p.id}
                                                value={p.id}
                                                className="block mt-2"
                                            >
                                                <span className="flex items-center">
                                                    <span
                                                        className="h-3 rounded-full"
                                                        style={{
                                                            backgroundColor:
                                                                p.color,
                                                        }}
                                                    ></span>
                                                    {p.priority}
                                                </span>
                                            </Radio>
                                        ))}
                                    </Radio.Group>
                                )}
                            </div>

                            <div className="md:col-span-2">
                                <label className="block font-medium mb-2">
                                    {/* <FormattedMessage id="AssignForTeam" /> */}
                                    Assign for Team
                                </label>

                                <Select
                                    options={teamList?.map((d) => ({
                                        value: d?.id,
                                        label: d?.name,
                                    }))}
                                    loading={teamLoading}
                                    // placeholder={formatMessage({
                                    //     id: 'AssignForTeam',
                                    // })}
                                    placeholder="Assign for team"
                                    value={
                                        formData.assignForTeamID
                                            ? {
                                                  value: formData.assignForTeamID,
                                                  label: teamList?.find(
                                                      (x) =>
                                                          x.id ===
                                                          formData.assignForTeamID
                                                  )?.name,
                                              }
                                            : null
                                    }
                                    onChange={(v) =>
                                        setFormData({
                                            ...formData,
                                            assignForTeamID: v?.value,
                                        })
                                    }
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block font-medium mb-2">
                                {/* <FormattedMessage id="description" /> */}
                                Description
                            </label>
                            <TextArea
                                size="large"
                                showCount
                                maxLength={550}
                                rows={5}
                                value={formData.description}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        description: e.target.value,
                                    })
                                }
                            />
                        </div>
                    </div>

                    <div className="lg:col-span-1">
                        <div className="sticky top-6 border rounded-2xl shadow-sm">
                            {loadingCard ? (
                                <div className="p-8">
                                    <Skeleton active paragraph={{ rows: 12 }} />
                                </div>
                            ) : subjectCard ? (
                                <div className="p-7 space-y-6">
                                    <div className="text-center pb-5 border-b">
                                        <h3 className="text-2xl font-bold text-gray-800">
                                            {subjectCard.subject?.name}
                                        </h3>
                                        <p className="text-sm text-gray-500 flex items-center justify-center gap-1 mt-1">
                                            <Hash className="w-4 h-4" /> ID:{' '}
                                            {subjectCard?.subject?.id}
                                        </p>
                                    </div>

                                    <div className="space-y-5">
                                        <div className="flex items-center gap-4">
                                            <Fingerprint className="w-6 h-6 text-gray-600" />
                                            <div>
                                                <p className="text-xs font-medium text-gray-500">
                                                    NUI
                                                </p>
                                                <p className="font-mono text-lg font-bold">
                                                    {subjectCard.subject
                                                        ?.uniqueNumber || '—'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-4">
                                            <MapPin className="w-6 h-6 text-gray-600 mt-1" />
                                            <div>
                                                <p className="text-xs font-medium text-gray-500">
                                                    {/* <FormattedMessage id="address" /> */}
                                                    Address
                                                </p>
                                                <p className="font-medium">
                                                    {subjectCard.subject
                                                        ?.address || '—'}
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    {subjectCard.subject?.city},{' '}
                                                    {
                                                        subjectCard.subject
                                                            ?.country
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Mail className="w-6 h-6 text-gray-600" />
                                            <div>
                                                <p className="text-xs font-medium text-gray-500">
                                                    {/* <FormattedMessage id="email" /> */}
                                                    Email
                                                </p>
                                                <p>
                                                    {subjectCard.subject
                                                        ?.email || '—'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Phone className="w-6 h-6 text-gray-600" />
                                            <div>
                                                <p className="text-xs font-medium text-gray-500">
                                                    {/* <FormattedMessage id="phone" /> */}
                                                    Phone
                                                </p>
                                                <p>
                                                    {subjectCard.subject
                                                        ?.phone || '—'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 pt-6 border-t">
                                        <div
                                            className={`p-5 rounded-xl text-center ${
                                                subjectCard?.totalOwedToSubject?.toFixed(
                                                    2
                                                ) <= 0
                                                    ? 'bg-green-50'
                                                    : 'bg-red-50'
                                            }`}
                                        >
                                            <ArrowUpRight
                                                className={`w-10 h-10 mx-auto mb-2 ${
                                                    subjectCard?.totalOwedToSubject?.toFixed(
                                                        2
                                                    ) <= 0
                                                        ? 'text-green-600'
                                                        : 'text-red-600'
                                                }`}
                                            />

                                            <p
                                                className={`text-xs font-medium ${
                                                    subjectCard?.totalOwedToSubject?.toFixed(
                                                        2
                                                    ) <= 0
                                                        ? 'text-green-600'
                                                        : 'text-red-600'
                                                }`}
                                            >
                                                {/* <FormattedMessage id="NaDetyrohet" /> */}
                                                Na detyrohet
                                            </p>

                                            <p
                                                className={`text-2xl font-bold ${
                                                    subjectCard?.totalOwedToSubject?.toFixed(
                                                        2
                                                    ) <= 0
                                                        ? 'text-green-600'
                                                        : 'text-red-600'
                                                }`}
                                            >
                                                {subjectCard.totalOwedToSubject?.toFixed(
                                                    2
                                                )}{' '}
                                                €
                                            </p>
                                        </div>

                                        <div
                                            className={`p-5 rounded-xl text-center ${
                                                subjectCard?.totalOwedFromSubject?.toFixed(
                                                    2
                                                ) <= 0
                                                    ? 'bg-green-50'
                                                    : 'bg-red-50'
                                            }`}
                                        >
                                            <ArrowDownLeft
                                                className={`w-10 h-10 mx-auto mb-2 ${
                                                    subjectCard?.totalOwedFromSubject?.toFixed(
                                                        2
                                                    ) <= 0
                                                        ? 'text-green-600'
                                                        : 'text-red-600'
                                                }`}
                                            />

                                            <p
                                                className={`text-xs font-medium ${
                                                    subjectCard?.totalOwedFromSubject?.toFixed(
                                                        2
                                                    ) <= 0
                                                        ? 'text-green-600'
                                                        : 'text-red-600'
                                                }`}
                                            >
                                                {/* <FormattedMessage id="IDetyrohet" /> */}
                                                I detyrohet
                                            </p>

                                            <p
                                                className={`text-2xl font-bold ${
                                                    subjectCard?.totalOwedFromSubject?.toFixed(
                                                        2
                                                    ) <= 0
                                                        ? 'text-green-600'
                                                        : 'text-red-600'
                                                }`}
                                            >
                                                {subjectCard.totalOwedFromSubject?.toFixed(
                                                    2
                                                )}{' '}
                                                €
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="p-16 text-center text-gray-400">
                                    <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-5 flex items-center justify-center">
                                        <User className="w-12 h-12 text-gray-500" />
                                    </div>
                                    <p className="font-semibold text-lg">
                                        {/* <FormattedMessage id="Asnjësubjektizgjedhur" /> */}
                                        Asnjë subjekt i zgjedhur
                                    </p>
                                    <p className="text-sm mt-2">
                                        {/* <FormattedMessage id="Zgjidhnjësubjektpërtëparëdetajet" /> */}
                                        Zgjidh një subjekt për tëparë detajet
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-10 flex justify-end gap-4 border-t pt-6">
                    <Button size="sm" onClick={() => navigate('/ticket')}>
                        {/* <FormattedMessage id="cancel" /> */}
                        Cancel
                    </Button>

                    {/* <LicenseGuard> */}
                    <Button
                        size="sm"
                        color="gray-800"
                        variant="solid"
                        onClick={handleSubmit}
                        disabled={!formData.title.trim()}
                    >
                        {/* <FormattedMessage id="save" /> */}
                        Save
                    </Button>
                    {/* </LicenseGuard> */}
                </div>
            </Card>
        </div>
    )
}

export default AddTicket
