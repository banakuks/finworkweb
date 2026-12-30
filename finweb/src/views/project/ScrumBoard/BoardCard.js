import { forwardRef } from 'react'
import classNames from 'classnames'
import { Card, Tag, Tooltip, Avatar } from 'components/ui'
import IconText from 'components/shared/IconText'
import {
    HiOutlineChatAlt2,
    HiOutlinePaperClip,
    HiFlag,
    HiPlusCircle,
} from 'react-icons/hi'
import {
    openDialog,
    updateDialogView,
    setSelectedTicketId,
} from './store/stateSlice'
import { useDispatch, useSelector } from 'react-redux'
import dayjs from 'dayjs'
import TicketContent from './TicketContent'

const BoardCard = forwardRef((props, ref) => {
    const dispatch = useDispatch()

    const selectedTab = useSelector(
        (state) => state.scrumBoard.state.selectedTab
    )

    const { listId, cardData, data, ...rest } = props

    const {
        id,
        name,
        subject,
        description,
        category,
        priority,
        members,
        createdAt: dueDate,
        numberOfMessages,
        numberOfAttachments,
    } = data

    const comments = numberOfMessages ?? 0
    const attachments = numberOfAttachments ?? 0
    const labels = []

    const onCardClick = () => {
        dispatch(openDialog())
        dispatch(updateDialogView('TICKET'))
        dispatch(setSelectedTicketId(id))
    }

    // Function to get initials from name
    const getInitials = (name) => {
        if (!name) return '?'
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2)
    }

    return (
        <Card
            ref={ref}
            className="hover:shadow-lg rounded-lg dark:bg-gray-700 bg-gray-50 mb-4"
            bodyClass="p-4"
            clickable
            onClick={onCardClick}
            {...rest}
        >
            {priority && (
                <Tag
                    prefix={
                        <p
                            style={{
                                backgroundColor: priority.color,
                            }}
                            className="h-2 w-2 mr-1 rounded-full"
                        ></p>
                    }
                    color={priority.color}
                    className="mr-2 rtl:ml-2 mb-2"
                    style={{
                        backgroundColor: priority.color,
                    }}
                >
                    {priority.priority}
                </Tag>
            )}
            {labels?.length > 0 && (
                <>
                    {labels.map((label, index) => (
                        <Tag
                            key={label + index}
                            className="mr-2 rtl:ml-2 mb-2"
                            prefix
                        >
                            {label}
                        </Tag>
                    ))}
                </>
            )}

            <h6 className="mb-2">{name}</h6>

            {dueDate && (
                <IconText
                    textClass="text-sm font-semibold"
                    className="mb-2"
                    icon={<HiFlag className="text-lg" />}
                >
                    {dayjs(dueDate).format('MMMM DD')}
                </IconText>
            )}

            <div className="flex items-center justify-between mt-3">
                <div className="flex items-center -space-x-2">
                    {members?.slice(0, 4).map((member, index) => (
                        <Tooltip key={member.id || index} title={member.name}>
                            <Avatar
                                shape="circle"
                                size={25}
                                className="bg-gradient-to-br from-indigo-500 to-blue-500 text-white font-medium ring-2 ring-white dark:ring-gray-700"
                            >
                                {getInitials(member.name)}
                            </Avatar>
                        </Tooltip>
                    ))}
                    {members?.length > 4 && (
                        <Tooltip title={`${members.length - 4} more`}>
                            <Avatar
                                shape="circle"
                                size={25}
                                className="bg-gradient-to-br from-indigo-500 to-blue-500 text-white font-medium ring-2 ring-white dark:ring-gray-700"
                            >
                                +{members.length - 4}
                            </Avatar>
                        </Tooltip>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <IconText
                        className="font-semibold"
                        icon={<HiOutlineChatAlt2 className="text-base" />}
                    >
                        {comments}
                    </IconText>

                    <IconText
                        icon={<HiOutlinePaperClip />}
                        className="text-base"
                    >
                        {attachments}
                    </IconText>
                </div>
            </div>
        </Card>
    )
})

export default BoardCard
