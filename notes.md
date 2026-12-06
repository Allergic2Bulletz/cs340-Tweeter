## Structure

Feed: Shows all the statuses of user A's following (latest status first)
Story: Shows all of user A's statuses
Following: Shows all of user A's following
Followers: Shows all users that follow user A

Posts have mentions + URLs (clickable), mention users by alias (handle)
Clicking the alias of a user makes them "User A" (including Feed)

## Concept Notes

# Context Hook

ToastContext.ts defines a ToastListContext (data structure) and ToastActionsContext (set of controls to modify the data structure). They give the type and the default value.
(Basically just the signature / shape of what the context is.)
ToastInfoProvider defines a provider for these contexts, so any child component can useContext(whichever) to get access to them.
(Provider actually defines something in the form of the context. Do we delete something locally when a child component wants to delete a notification, or do we run a fetch request?)

## TODO

Following a user seems to increase users by the current user count instead of +1

Presumably we will need to make sure we cannot post as another user.
Also, we may need to guard against following/unfollowing as another user.

Data for each pair of tabs looks identical.

navigateToUser & extractAlias functions should be extracted to a helper file or smth because both scrollers & UserItem/StatusItem use them
navigateToUser is actually specifically supposed to be implemented as a hook! ~50:00 of the demo video for part 3

reference MessageHooks to see how to cut down on the number of UserInfoContexts need to be hooked in
