import React, { useState } from 'react'
import { Steps, Button, Spinner } from 'components/ui'
import axios from 'axios'
import { useSelector, useDispatch } from 'react-redux'
import { jwtDecode } from 'jwt-decode'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { IoClose } from 'react-icons/io5'

import Step1ProjectInfo from './StepProjectInfo'
import Step2Roles from './StepRoles'
import Step3Members from './StepMembers'
import { AdaptableCard } from 'components/shared'
// import { FormattedMessage } from 'react-intl'
import { Breadcrumb } from 'antd'
import { Link } from 'react-router-dom'
import { GrAddCircle } from 'react-icons/gr'

const CreateProjectPage = () => {
    const url = process.env.REACT_APP_API_URL
    const token = useSelector((s) => s.auth.session.token)
    const decoded = jwtDecode(token)
    const OrganisationAuthorizeKey = decoded?.CoreOrganisationID

    const [step, setStep] = useState(0)
    const navigate = useNavigate()

    const [projectInfo, setProjectInfo] = useState(null)
    const [rolesList, setRolesList] = useState([])
    const [membersList, setMembersList] = useState([])

    const [loadingSubmit, setLoadingSubmit] = useState(false)

    const handleStep1Next = async (payload) => {
        setLoadingSubmit(true)

        try {
            const res = await axios.post(`${url}/service/hr/Project`, payload, {
                headers: { OrganisationAuthorizeKey },
            })

            const newID = res.data.id

            setProjectInfo({ ...payload, id: newID })

            setStep(1)
        } catch (err) {
            console.log(err)
            toast.error('Failed to save project')
        }

        setLoadingSubmit(false)
    }

    const handleFinish = async () => {
        if (!projectInfo) return toast.error('Project info missing')
        if (rolesList.length === 0)
            return toast.error('At least 1 role required')
        if (membersList.length === 0)
            return toast.error('At least 1 member required')

        setLoadingSubmit(true)

        try {
            const projectID = projectInfo.id

            for (const r of rolesList) {
                const createRoleDto = {
                    id: 0,
                    projectID,
                    name: r.name,
                    description: r.description,
                    canManageProject: !!r.canManageProject,
                    canManageTasks: !!r.canManageTasks,
                    canManageMilestones: !!r.canManageMilestones,
                    canReviewDeliverables: !!r.canReviewDeliverables,
                    canViewReports: !!r.canViewReports,
                }

                await axios.post(
                    `${url}/service/hr/ProjectMemberRole`,
                    createRoleDto,
                    {
                        headers: { OrganisationAuthorizeKey },
                    }
                )
            }

            const rolesRes = await axios.get(
                `${url}/service/hr/ProjectMemberRole/project?id=${projectID}`,
                { headers: { OrganisationAuthorizeKey } }
            )

            const backendRoles = rolesRes.data

            const membersPayload = membersList.map((m) => {
                const foundRole = backendRoles.find(
                    (x) => x.name === m.roleLabel
                )

                return {
                    id: 0,
                    projectID,
                    organisationUserID: m.userID,
                    projectMemberRoleID: foundRole.id,
                }
            })

            for (const mem of membersPayload) {
                await axios.post(`${url}/service/hr/ProjectMember`, mem, {
                    headers: { OrganisationAuthorizeKey },
                })
            }

            toast.success('Project successfully created')

            setStep(0)
            setProjectInfo(null)
            setRolesList([])
            setMembersList([])
        } catch (err) {
            console.log(err)
            toast.error('Failed to create project')
        }

        setLoadingSubmit(false)
    }

    return (
        <AdaptableCard className="bg-white mx-auto w-full">
            {/* <header className="border-b pb-3 mr-5 flex flex-wrap gap-2 justify-between items-center"> */}
            {/* <div>
                    <Breadcrumb
                        className="text-sm text-gray-600 m-0"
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
                                    <Link to="/projects">
                                        <FormattedMessage id="Projektet" />
                                    </Link>
                                ),
                            },

                            {
                                title: <FormattedMessage id="ShtoProjekt" />,
                            },
                        ]}
                    />

                    <h3 className="font-bold m-0">
                        <FormattedMessage id="new-project" />
                    </h3>

                    <span className="font-thin text-gray-600">
                        <FormattedMessage id="manageproject" />
                    </span>
                </div> */}
            {/* </header> */}
            <div className="flex items-center justify-between mb-6">
                {/* <h2 className="text-2xl font-semibold">Add New Project</h2> */}

                {/* <button
          onClick={() => navigate('/projects')}
          className=" hover:text-red-500 transition p-2 rounded-full "
        >
          <IoClose size={26} />
        </button> */}
            </div>

            <Steps current={step} clickable={false}>
                <Steps.Item title="Project Info" />
                <Steps.Item title="Roles" />
                <Steps.Item title="Members" />
            </Steps>

            <div className="mt-10">
                {step === 0 && (
                    <Step1ProjectInfo
                        setProjectInfo={setProjectInfo}
                        onSubmit={handleStep1Next}
                        loading={loadingSubmit}
                    />
                )}

                {step === 1 && (
                    <Step2Roles
                        rolesList={rolesList}
                        setRolesList={setRolesList}
                        next={() => setStep(2)}
                        back={() => setStep(0)}
                        projectID={projectInfo?.id}
                    />
                )}

                {step === 2 && (
                    <Step3Members
                        membersList={membersList}
                        setMembersList={setMembersList}
                        rolesList={rolesList}
                        back={() => setStep(1)}
                        onFinish={handleFinish}
                        loading={loadingSubmit}
                        projectID={projectInfo?.id}
                    />
                )}
            </div>
        </AdaptableCard>
    )
}

export default CreateProjectPage
