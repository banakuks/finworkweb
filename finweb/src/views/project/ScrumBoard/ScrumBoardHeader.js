import React, { useEffect } from 'react'
import { Button } from 'components/ui'
// import BoardAddNewColumn from './BoardAddNewColumn';
import QuickFilterTab from './QuickFilterTab'
import { AdaptableCard, Container, UsersAvatarGroup } from 'components/shared'
import { getMembers } from './store/dataSlice'
import { openDialog, updateDialogView } from './store/stateSlice'
import { HiOutlineUserAdd, HiOutlineCog } from 'react-icons/hi'
import { useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
// import { FormattedMessage } from 'react-intl'
import { Breadcrumb } from 'antd'
import { Link } from 'react-router-dom'
import { GrAddCircle } from 'react-icons/gr'
// import LicenseGuard from 'utils/hooks/LicenseGuard'

const BoardHeader = () => {
    const dispatch = useDispatch()

    const navigate = useNavigate()

    const boardMembers = useSelector(
        (state) => state.scrumBoard.data.boardMembers
    )

    const onAddMember = () => {
        dispatch(updateDialogView('ADD_MEMBER'))
        dispatch(openDialog())
    }

    useEffect(() => {
        dispatch(getMembers())
    }, [dispatch])

    return (
        <div className="border-b border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 rounded-xl">
            <header className="border-b pb-3 mr-5 flex flex-wrap gap-2 justify-end">
                {/* <div>
                    <Breadcrumb
                        className="text-sm text-gray-600 mb-2"
                        items={[
                            {
                                title: (
                                    <Link to="/home">
                                        <FormattedMessage id="faqja-kryesore" />
                                    </Link>
                                ),
                            },
                            {
                                title: <FormattedMessage id="Ticket" />,
                            },
                        ]}
                    />

                    <h3 className="font-bold m-0">
                        <FormattedMessage
                            id="lista-ticketave"
                            defaultMessage="Ticket"
                        />
                    </h3>

                    <span className="font-thin text-gray-600">
                        <FormattedMessage id="manageTicket" />
                    </span>
                </div> */}

                {/* <LicenseGuard> */}
                <Button
                    size="sm"
                    color="gray-800"
                    variant="solid"
                    // icon={<GrAddCircle size={18} />}
                    onClick={() => navigate('/addticket')}
                >
                    {/* <FormattedMessage
                        id="shto-te-ri"
                        defaultMessage="Shto të ri"
                    /> */}
                    Shto te ri
                </Button>
                {/* </LicenseGuard> */}
            </header>
            <Container className="px-6">
                <div className="flex justify-between items-end mb-6">
                    <UsersAvatarGroup users={boardMembers} />
                </div>
                <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4">
                    <QuickFilterTab />
                    <div className="flex items-center gap-2">
                        {/* <Button
              size="sm"
              onClick={onAddMember}
              icon={<HiOutlineUserAdd />}
            /> */}
                        {/* <Button
              size="sm"
              onClick={() => navigate('/app/account/settings/profile')}
              icon={<HiOutlineCog />}
            /> */}
                        {/* <BoardAddNewColumn /> */}
                    </div>
                </div>
            </Container>
        </div>
    )
}

export default BoardHeader
