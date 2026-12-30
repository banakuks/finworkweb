import React from 'react'
import { Avatar, Dropdown } from 'components/ui'
import withHeaderItem from 'utils/hoc/withHeaderItem'
import useAuth from 'utils/hooks/useAuth'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import classNames from 'classnames'
import { HiOutlineUser, HiOutlineLogout } from 'react-icons/hi'
import { MdPerson, MdSwitchLeft } from 'react-icons/md'
import { Building } from 'lucide-react'
import { jwtDecode } from 'jwt-decode'

const dropdownItemList = [
    // {
    //     label: 'Profile',
    //     path: '/profile',
    //     icon: <MdPerson />,
    // },
    // {
    //     label: 'Organization',
    //     path: '/organisationview',
    //     icon: <Building />,
    // },
    // {
    //     label: 'Change Business',
    //     path: '/organisationUnitList',
    //     icon: <MdSwitchLeft />,
    // },
]

export const UserDropdown = ({ className }) => {
    const token = useSelector((state) => state.auth.session.token)

    let decodedToken = {}
    try {
        decodedToken = token ? jwtDecode(token) : {}
    } catch (error) {
        console.error('Invalid token:', error)
    }

    const profileImg = decodedToken?.Profile
    const storageUrl = process.env.REACT_APP_API_STORAGE_URL || ''

    const profileSrc = profileImg
        ? `${storageUrl.replace('/api', '')}${profileImg}`
        : ''

    const fullName = decodedToken?.unique_name || 'User'
    const username = decodedToken?.Username || ''
    const role = decodedToken?.CoreRoleName || ''

    const { signOut } = useAuth()

    const UserAvatar = (
        <div className={classNames(className, 'flex items-center gap-2')}>
            <Avatar
                size={32}
                shape="circle"
                src={profileSrc}
                icon={<HiOutlineUser />}
            />
            <div className="hidden md:block">
                {/* <div className="text-xs capitalize">{role}</div> */}
                <div className="font-bold">{fullName}</div>
            </div>
        </div>
    )

    return (
        <div>
            <Dropdown
                menuStyle={{ minWidth: 240 }}
                renderTitle={UserAvatar}
                placement="bottom-end"
            >
                <Dropdown.Item variant="header">
                    <div className="py-2 px-3 flex items-center gap-2">
                        <Avatar
                            shape="circle"
                            src={profileSrc}
                            icon={<HiOutlineUser />}
                        />
                        <div>
                            <div className="font-bold text-gray-900 dark:text-gray-100">
                                {fullName}
                            </div>
                            <div className="text-xs">{username}</div>
                            <div className="text-xs text-gray-500">{role}</div>
                        </div>
                    </div>
                </Dropdown.Item>

                <Dropdown.Item variant="divider" />

                {dropdownItemList.map((item) => (
                    <Dropdown.Item
                        key={item.path}
                        eventKey={item.label}
                        className="mb-1 px-0"
                    >
                        <Link
                            className="flex h-full w-full px-2"
                            to={item.path}
                        >
                            <span className="flex gap-2 items-center w-full">
                                <span className="text-xl opacity-50">
                                    {item.icon}
                                </span>
                                <span>{item.label}</span>
                            </span>
                        </Link>
                    </Dropdown.Item>
                ))}

                {/* <Dropdown.Item variant="divider" /> */}

                <Dropdown.Item
                    onClick={signOut}
                    eventKey="Sign Out"
                    className="gap-2"
                >
                    <span className="text-xl opacity-50">
                        <HiOutlineLogout />
                    </span>
                    <span>Sign Out</span>
                </Dropdown.Item>
            </Dropdown>
        </div>
    )
}

export default withHeaderItem(UserDropdown)
