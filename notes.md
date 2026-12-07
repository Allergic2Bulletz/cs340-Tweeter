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

# Avoiding Stale Closures

const [items, setItems] = useState<Status[]>([]);

const addItems = (newItems: Status[]) => {
setItems([...items, ...newItems]); // `items` = the value from the render that created this function
};

setItems([...items, ...newItems]); // value form: uses the snapshot
setItems(prev => [...prev, ...newItems]); // updater form: React passes the current state
Use the updater form whenever new state depends on old state.

## TODO

Following a user seems to increase users by the current user count instead of +1

Presumably we will need to make sure we cannot post as another user.
Also, we may need to guard against following/unfollowing as another user.

Loading presenterRef generic function? Take an observer, a ref, and fill it with the presenter if it's null. Optional injector from prop

Anything that references FakeData should probably be refactored.
tweeter-shared/dist/util/FakeData.d.ts helps show where they are all

PostStatus for example of method that needs to move into a service class
Functionality:
User info + logout + login functionality
Status functionality
Followers functionality

Check the hooks too; at least user navigations

PAGE_SIZE set in multiple locations? CONSTS file import?

register/login presenters? Combined presenter + authService?
AppNavbar
