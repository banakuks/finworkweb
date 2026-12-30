import React from 'react'
import {
    HiOutlineColorSwatch,
    HiOutlineDesktopComputer,
    HiOutlineTemplate,
    HiOutlineViewGridAdd,
    HiOutlineHome,
    HiOutlineViewGrid,
    HiOutlineFolder,
    HiOutlineViewBoards,
    HiOutlineExclamationCircle,
} from 'react-icons/hi'

import { BiSupport } from 'react-icons/bi'

const navigationIcon = {
    home: <HiOutlineHome />,
    singleMenu: <HiOutlineViewGridAdd />,
    collapseMenu: <HiOutlineTemplate />,
    groupSingleMenu: <HiOutlineDesktopComputer />,
    groupCollapseMenu: <HiOutlineColorSwatch />,
    dashboard: <HiOutlineViewGrid />,
    project: <HiOutlineFolder />,
    scrum: <HiOutlineViewBoards />,
    issue: <HiOutlineExclamationCircle />,
    support: <BiSupport />,
}

export default navigationIcon
