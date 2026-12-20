import { getBackendClient } from '../auth/backendClient.js'

export class BackendDataError extends Error {
  constructor(message, code, status) {
    super(message)
    this.name = 'BackendDataError'
    this.code = code
    this.status = status
  }
}

function normalizeError(error) {
  return new BackendDataError(
    error?.message || 'The backend request failed. Please try again.',
    error?.code || 'BACKEND_REQUEST_FAILED',
    error?.status,
  )
}

function unwrap(result) {
  if (result?.error) throw normalizeError(result.error)
  return result?.data
}

function mapGroup(group) {
  if (!group) return null
  return {
    groupId: group.id || group.groupId,
    name: group.name,
    description: group.description || '',
    organizerId: group.organizer_id || group.organizerId,
    exchangeDate: group.exchange_date || group.exchangeDate,
    giftBudget: group.giftBudget || {
      currency: group.currency || 'INR',
      minimum: Number(group.budget_min ?? group.minimum ?? 0),
      maximum: Number(group.budget_max ?? group.maximum ?? 0),
    },
    status: group.status || 'upcoming',
    memberCount: Number(group.member_count ?? group.memberCount ?? 1),
    role: group.role || 'member',
    createdAt: group.created_at || group.createdAt,
  }
}

function mapGroupDetails(group) {
  const mapped = mapGroup(group)
  if (!mapped) return null
  return {
    ...mapped,
    members: (group.members || []).map((member) => ({
      userId: member.userId || member.user_id,
      displayName: member.displayName || member.display_name,
      role: member.role,
      joinedAt: member.joinedAt || member.joined_at,
    })),
    assignmentCount: Number(group.assignmentCount ?? group.assignment_count ?? 0),
    assignmentStatus: group.assignmentStatus || group.assignment_status || 'pending',
  }
}

async function getSessionUser(backend) {
  const result = unwrap(await backend.auth.getSession())
  return result?.session?.user || null
}

export function createBackendDataService({
  backendFactory = getBackendClient,
} = {}) {
  async function createGroup({
    name,
    description = '',
    exchangeDate,
    giftBudget,
  }) {
    const backend = await backendFactory()
    const data = unwrap(await backend.rpc('create_secret_santa_group', {
      p_name: name,
      p_description: description,
      p_exchange_date: exchangeDate,
      p_budget_min: giftBudget.minimum,
      p_budget_max: giftBudget.maximum,
      p_currency: giftBudget.currency || 'INR',
    }).single())

    return {
      group: mapGroup(data.group),
      invitationCode: data.invitationCode,
    }
  }

  async function joinGroup(invitationCode) {
    const backend = await backendFactory()
    const data = unwrap(await backend.rpc('join_secret_santa_group', {
      p_invitation_code: invitationCode,
    }).single())
    return {
      groupId: data.groupId,
      alreadyMember: Boolean(data.alreadyMember),
      group: mapGroup(data.group),
    }
  }

  async function listGroups({ limit = 20, cursor } = {}) {
    const backend = await backendFactory()
    let membershipsQuery = backend
      .from('secret_santa_memberships')
      .select('group_id,role,joined_at')
      .order('joined_at', { ascending: false })
      .limit(limit)

    if (cursor) membershipsQuery = membershipsQuery.lt('joined_at', cursor)

    const memberships = unwrap(await membershipsQuery)
    if (!memberships?.length) return { items: [], nextCursor: null }

    const groupIds = memberships.map((membership) => membership.group_id)
    const groups = unwrap(await backend
      .from('secret_santa_groups')
      .select('*')
      .in('id', groupIds))
    const memberRows = unwrap(await backend
      .from('secret_santa_memberships')
      .select('group_id')
      .in('group_id', groupIds))
    const memberCounts = new Map()
    memberRows.forEach((member) => {
      memberCounts.set(member.group_id, (memberCounts.get(member.group_id) || 0) + 1)
    })
    const groupMap = new Map(groups.map((group) => [group.id, group]))

    const items = memberships.map((membership) => {
      const group = groupMap.get(membership.group_id)
      return mapGroup({
        ...group,
        role: membership.role,
        member_count: memberCounts.get(membership.group_id) || 0,
      })
    }).filter(Boolean)

    return {
      items,
      nextCursor: memberships.length === limit
        ? memberships[memberships.length - 1].joined_at
        : null,
    }
  }

  async function getDashboardStats() {
    const backend = await backendFactory()
    const data = unwrap(await backend.rpc('get_secret_santa_dashboard').single())
    return {
      totalGroups: Number(data.totalGroups || 0),
      createdByMe: Number(data.createdByMe || 0),
      joinedGroups: Number(data.joinedGroups || 0),
      pendingAssignments: Number(data.pendingAssignments || 0),
      upcomingExchanges: Number(data.upcomingExchanges || 0),
      recentGroups: (data.recentGroups || []).map(mapGroup),
      recentActivity: data.recentActivity || [],
    }
  }

  async function getGroupDetails(groupId) {
    const backend = await backendFactory()
    const data = unwrap(await backend.rpc('get_secret_santa_group_details', {
      p_group_id: groupId,
    }).single())
    return mapGroupDetails(data)
  }

  async function updateGroup(groupId, values) {
    const backend = await backendFactory()
    const data = unwrap(await backend
      .from('secret_santa_groups')
      .update({
        name: values.name,
        description: values.description,
        exchange_date: values.exchangeDate,
        budget_min: values.giftBudget.minimum,
        budget_max: values.giftBudget.maximum,
        currency: values.giftBudget.currency,
        updated_at: new Date().toISOString(),
      })
      .eq('id', groupId)
      .select('*')
      .single())
    return { group: mapGroup(data) }
  }

  async function leaveGroup(groupId) {
    const backend = await backendFactory()
    const data = unwrap(await backend.rpc('leave_secret_santa_group', {
      p_group_id: groupId,
    }).single())
    return data
  }

  async function generateAssignments(groupId, restrictions = []) {
    const backend = await backendFactory()
    const data = unwrap(await backend.rpc('generate_secret_santa_assignments', {
      p_group_id: groupId,
      p_restricted_pairs: restrictions.map((restriction) => ({
        giver_id: restriction.giverId || restriction.firstId,
        recipient_id: restriction.recipientId || restriction.secondId,
      })),
    }).single())
    return {
      participantCount: Number(data.participantCount || 0),
      assignmentCount: Number(data.assignmentCount || 0),
      status: data.status,
    }
  }

  async function getMyAssignment(groupId) {
    const backend = await backendFactory()
    const data = unwrap(await backend.rpc('get_secret_santa_my_assignment', {
      p_group_id: groupId,
    }).single())
    return {
      groupId: data.groupId,
      groupName: data.groupName,
      recipientName: data.recipientName,
      recipientInterests: data.recipientInterests || [],
      giftBudget: data.giftBudget,
      exchangeDate: data.exchangeDate,
    }
  }

  async function listNotifications() {
    const backend = await backendFactory()
    const data = unwrap(await backend
      .from('secret_santa_notifications')
      .select('*')
      .order('created_at', { ascending: false }))
    return data.map((notification) => ({
      id: notification.id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      groupId: notification.group_id,
      isRead: notification.is_read,
      createdAt: notification.created_at,
    }))
  }

  async function markNotificationRead(notificationId) {
    const backend = await backendFactory()
    const data = unwrap(await backend
      .from('secret_santa_notifications')
      .update({ is_read: true })
      .eq('id', notificationId)
      .select('*')
      .single())
    return data
  }

  async function clearNotifications() {
    const backend = await backendFactory()
    return unwrap(await backend.rpc('clear_secret_santa_notifications').single())
  }

  async function refreshNotifications() {
    const backend = await backendFactory()
    return unwrap(await backend.rpc('refresh_secret_santa_notifications').single())
  }

  async function getProfileInterests() {
    const backend = await backendFactory()
    const user = await getSessionUser(backend)
    if (!user) return []
    const data = unwrap(await backend
      .from('secret_santa_profiles')
      .select('interests')
      .eq('user_id', user.id)
      .maybeSingle())
    return data?.interests || []
  }

  async function saveProfileInterests(interests) {
    const backend = await backendFactory()
    const user = await getSessionUser(backend)
    if (!user) throw new BackendDataError('Sign in to save profile interests.', 'UNAUTHENTICATED', 401)
    const data = unwrap(await backend
      .from('secret_santa_profiles')
      .upsert({
        user_id: user.id,
        interests,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' })
      .select('interests')
      .single())
    return data.interests || []
  }

  return {
    createGroup,
    joinGroup,
    listGroups,
    getDashboardStats,
    getGroupDetails,
    updateGroup,
    leaveGroup,
    generateAssignments,
    getMyAssignment,
    listNotifications,
    markNotificationRead,
    clearNotifications,
    refreshNotifications,
    getProfileInterests,
    saveProfileInterests,
  }
}

export function createBackendApiClient({
  dataService = createBackendDataService(),
} = {}) {
  return async function apiRequest(path, options = {}) {
    const [pathname, queryString = ''] = path.split('?')
    const params = new URLSearchParams(queryString)
    const method = options.method || 'GET'

    if (pathname === '/dashboard/stats' && method === 'GET') {
      return dataService.getDashboardStats()
    }
    if (pathname === '/groups' && method === 'GET') {
      return dataService.listGroups({
        limit: Number(params.get('limit') || 20),
        cursor: params.get('cursor'),
      })
    }
    if (pathname === '/groups' && method === 'POST') {
      return dataService.createGroup(options.body)
    }
    if (pathname === '/groups/join' && method === 'POST') {
      return dataService.joinGroup(options.body.invitationCode)
    }

    const groupMatch = pathname.match(/^\/groups\/([^/]+)$/)
    if (groupMatch) {
      const groupId = decodeURIComponent(groupMatch[1])
      if (method === 'GET') return dataService.getGroupDetails(groupId)
      if (method === 'PUT') return dataService.updateGroup(groupId, options.body)
    }

    const membershipMatch = pathname.match(/^\/groups\/([^/]+)\/membership$/)
    if (membershipMatch && method === 'DELETE') {
      return dataService.leaveGroup(decodeURIComponent(membershipMatch[1]))
    }

    const assignmentsMatch = pathname.match(/^\/groups\/([^/]+)\/assignments$/)
    if (assignmentsMatch && method === 'POST') {
      return dataService.generateAssignments(
        decodeURIComponent(assignmentsMatch[1]),
        options.body.restrictions || [],
      )
    }

    const assignmentMatch = pathname.match(/^\/groups\/([^/]+)\/assignment$/)
    if (assignmentMatch && method === 'GET') {
      return dataService.getMyAssignment(decodeURIComponent(assignmentMatch[1]))
    }

    throw new BackendDataError(
      `Unsupported backend operation: ${method} ${pathname}`,
      'UNSUPPORTED_OPERATION',
      404,
    )
  }
}
