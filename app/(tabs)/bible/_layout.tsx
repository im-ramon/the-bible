import BiblePagesHeader from '@/components/bible_pages_header';
import { useAppContext } from '@/contexts/app.context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BooksScreen from './books';
import ChaptersScreen from './chapters';
import SelectVerseScreen from './select-verse';
import VersesScreen from './verses';

const Stack = createNativeStackNavigator();

export default function BibleStack() {
    const { colors } = useAppContext();

    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: true,
                contentStyle: { backgroundColor: colors.BACKGROUND },
                header: (props) => <BiblePagesHeader props={props} />,
                animation: 'slide_from_right',
            }}
        >
            <Stack.Screen
                name="books"
                component={BooksScreen}
                options={{ title: 'Bíblia' }}
            />
            <Stack.Screen
                name="chapters"
                component={ChaptersScreen}
                options={({ route }: { route: { params?: { bookName?: string } } }) => ({
                    title: route.params?.bookName || 'Chapters',
                })}
            />
            <Stack.Screen
                name="select-verse"
                component={SelectVerseScreen}
                options={({ route }: { route: { params?: { bookName?: string; chapter?: number } } }) => ({
                    title: `${route.params?.bookName ?? ''} ${route.params?.chapter ?? ''}`.trim(),
                })}
            />
            <Stack.Screen
                name="verses"
                component={VersesScreen}
                options={({ route }: { route: { params?: { bookName?: string; chapter?: number } } }) => ({
                    title: `${route.params?.bookName ?? ''} ${route.params?.chapter ?? ''}`.trim(),
                })}
            />
        </Stack.Navigator>
    );
}
