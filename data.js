// Dữ liệu chép từ vở ghi. Mỗi dòng: chủ đề|chữ Hán|pinyin|nghĩa|ghi chú (không bắt buộc)
const TOPICS = [
  ['chao', '👋', 'Chào hỏi & làm quen'],
  ['nguoi', '👪', 'Con người & gia đình'],
  ['so', '🔢', 'Số, lượng từ & tiền'],
  ['time', '⏰', 'Thời gian'],
  ['food', '🍜', 'Ăn uống & gọi món'],
  ['shop', '🛍️', 'Mua sắm & màu sắc'],
  ['place', '📍', 'Địa điểm & phương hướng'],
  ['travel', '🚌', 'Đi lại & du lịch'],
  ['school', '📚', 'Học tập & công việc'],
  ['life', '🎬', 'Sinh hoạt & giải trí'],
  ['thing', '🏠', 'Đồ vật & nhà cửa'],
  ['health', '🌧️', 'Thời tiết & sức khỏe'],
  ['verb', '🏃', 'Động từ thường dùng'],
  ['func', '🧩', 'Hư từ, phó từ & tính từ'],
];

const LESSONS = [
['Buổi đầu', `
chao|你好|nǐ hǎo|xin chào
chao|老师好|lǎoshī hǎo|em chào thầy / cô
nguoi|王老师|Wáng lǎoshī|thầy / cô Vương
nguoi|张|Zhāng|họ Trương
nguoi|刘|Liú|họ Lưu
nguoi|大家|dàjiā|mọi người
func|好|hǎo|tốt, khỏe
func|们|men|chỉ số nhiều|Đứng sau đại từ hoặc danh từ chỉ người: 老师们
nguoi|我|wǒ|tôi
school|学生|xuéshēng|học sinh, sinh viên
nguoi|您|nín|ngài, ông, bà|Ngôi 2, trang trọng
chao|谢谢|xièxie|cảm ơn|谢谢啦! / 多谢!
chao|不客气|bú kèqi|đừng khách sáo
chao|不谢|búxiè|không có gì
school|同学|tóngxué|bạn học
chao|再见|zàijiàn|tạm biệt|再 = lại, 见 = gặp
`],
['25/10', `
chao|请问|qǐng wèn|xin hỏi
verb|请|qǐng|mời, xin, hãy|请 + động từ
verb|问|wèn|hỏi
nguoi|你|nǐ|bạn, anh, chị, em
verb|叫|jiào|gọi là, tên là|Chủ ngữ + 叫 + tên
func|什么|shénme|gì, cái gì|你叫什么名字？
chao|名字|míngzi|tên
chao|姓|xìng|họ
func|不|bù|không|Trước thanh 4 đọc thành bú
verb|是|shì|là
chao|对不起|duìbuqǐ|xin lỗi
chao|没关系|méi guānxi|không sao, không có gì
chao|没事|méishì|không sao, không có gì
func|很|hěn|rất
func|吗|ma|... không? phải không?|Đứng cuối câu hỏi
func|高兴|gāoxìng|vui, vui vẻ|很高兴认识你
chao|认识|rènshi|quen, làm quen
func|也|yě|cũng|也是: cũng là / cũng thế
`],
['27/10', `
nguoi|人|rén|người
place|越南|Yuènán|Việt Nam
func|的|de|của (trợ từ)|Định ngữ + 的 + trung tâm ngữ: 我的老师
place|中国|Zhōngguó|Trung Quốc
place|法国|Fǎguó|Pháp
school|中文|Zhōngwén|tiếng Trung
func|这|zhè|này, đây|这是: đây là
nguoi|谁|shéi|ai|Cũng đọc là shuí
nguoi|女朋友|nǚpéngyou|bạn gái, người yêu
func|哪|nǎ|nào|哪 + lượng từ + danh từ
place|国|guó|quốc gia, đất nước
nguoi|她|tā|cô ấy, chị ấy
nguoi|他|tā|anh ấy, cậu ấy
chao|喂|wèi|alo
nguoi|姐姐|jiějie|chị gái
school|工作|gōngzuò|công việc; đi làm
func|还|hái|vẫn
func|忙|máng|bận rộn
func|对|duì|đúng
func|太|tài|quá, lắm|太 + tính từ + 了: 太好了！ Phủ định: 不太...
nguoi|我们|wǒmen|chúng tôi, chúng ta
verb|想|xiǎng|muốn, nhớ
`],
['29/10', `
verb|有|yǒu|có
verb|没有|méiyǒu|không có
so|多少|duōshao|bao nhiêu
func|多|duō|nhiều
func|少|shǎo|ít
so|个|gè|cái, chiếc, người, con (lượng từ)|Số + lượng từ + danh từ: 一个学生
so|一|yī|số 1
so|二|èr|số 2
so|三|sān|số 3
so|四|sì|số 4
so|五|wǔ|số 5
so|六|liù|số 6
so|七|qī|số 7
so|八|bā|số 8
so|九|jiǔ|số 9
so|十|shí|số 10
so|二十三|èrshísān|số 23|二十 (20) + 三 (3)
nguoi|哥哥|gēge|anh trai
func|呢|ne|thế còn... (cuối câu hỏi)
func|和|hé|và, với
nguoi|家|jiā|gia đình, nhà
so|几|jǐ|mấy, vài|几 + lượng từ + tân ngữ?
so|口|kǒu|lượng từ chỉ người trong gia đình; miệng
nguoi|爸爸|bàba|bố, ba
nguoi|妈妈|māma|mẹ
nguoi|妹妹|mèimei|em gái
nguoi|弟弟|dìdi|em trai
so|两|liǎng|hai (khi chỉ số lượng)|两个人
nguoi|儿子|érzi|con trai
nguoi|孩子|háizi|con, trẻ con|女孩子: bé gái, 男孩子: bé trai
nguoi|女儿|nǚ'ér|con gái
so|岁|suì|tuổi
time|今年|jīnnián|năm nay
func|多大|duō dà|bao nhiêu tuổi, lớn thế nào
func|大|dà|lớn
func|小|xiǎo|nhỏ, bé
`],
['1/11', `
time|今天|jīntiān|hôm nay
time|号|hào|ngày, mùng (văn nói)
time|日|rì|ngày, mùng (văn viết)
time|月|yuè|tháng|一月一号: ngày 1 tháng 1
time|星期|xīngqī|thứ, tuần|星期 + số (1-6)
time|这个星期|zhège xīngqī|tuần này
time|一个星期|yí ge xīngqī|một tuần
time|星期一|xīngqīyī|thứ hai
time|星期二|xīngqī'èr|thứ ba
time|星期三|xīngqīsān|thứ tư
life|休息|xiūxi|nghỉ, nghỉ ngơi
verb|会|huì|biết, có thể|会 / 不会 + động từ
food|做饭|zuò fàn|nấu cơm
verb|做|zuò|làm, nấu
food|面条儿|miàntiáor|mì, mì sợi
food|饺子|jiǎozi|sủi cảo
so|一些|yìxiē|một số, một vài
food|菜|cài|món ăn, rau
school|上班|shàng bān|đi làm
school|下班|xià bān|tan làm
school|上课|shàng kè|đi học, lên lớp
school|下课|xià kè|tan học
func|新|xīn|mới
func|旧|jiù|cũ
thing|电脑|diànnǎo|máy tính
func|真|zhēn|thật, thực sự
func|好看|hǎokàn|đẹp, dễ xem
life|喜欢|xǐhuan|thích|喜欢 + động từ / tân ngữ
nguoi|它|tā|nó (đồ vật, con vật)
`],
['3/11', `
thing|手机|shǒujī|điện thoại di động
thing|电话|diànhuà|điện thoại (máy cố định)
so|手机号|shǒujī hào|số di động
so|电话号|diànhuà hào|số điện thoại bàn|Đọc số điện thoại: số 1 đọc là yāo, số 0 là líng
time|明天|míngtiān|ngày mai
verb|去|qù|đi|去 + địa điểm
place|哪儿|nǎr|đâu, chỗ nào
verb|想|xiǎng|muốn
place|超市|chāoshì|siêu thị|一家超市: một cái siêu thị
verb|买|mǎi|mua
shop|东西|dōngxi|đồ, đồ đạc
place|东|dōng|phía đông
place|西|xī|phía tây
place|南|nán|phía nam
place|北|běi|phía bắc
so|些|xiē|một ít, một vài|这些 + danh từ: những cái này
food|牛奶|niúnǎi|sữa bò
food|喝|hē|uống
food|吃|chī|ăn
food|晚饭|wǎnfàn|bữa tối
place|那边|nàbian|bên kia, chỗ đó
place|这边|zhèbian|bên này
food|包子|bāozi|bánh bao (có nhân)
func|非常|fēicháng|rất, vô cùng, cực kỳ
food|好吃|hǎochī|ngon
food|米饭|mǐfàn|cơm (cơm trắng)
func|怎么|zěnme|thế nào|怎么 + động từ: làm ... bằng cách nào
travel|坐|zuò|ngồi, đi (xe, tàu)
travel|出租车|chūzūchē|xe taxi
food|西安饭店|Xī'ān Fàndiàn|nhà hàng Tây An
`],
['5/11', `
time|现在|xiànzài|bây giờ, hiện tại
time|点|diǎn|giờ|现在几点: bây giờ mấy giờ
time|分|fēn|phút
time|早上|zǎoshang|buổi sáng, sáng sớm
time|上午|shàngwǔ|buổi sáng
school|课|kè|tiết học
time|下午|xiàwǔ|buổi chiều
verb|见|jiàn|gặp, gặp mặt
func|吧|ba|nhé, thôi (trợ từ gợi ý)
life|电影院|diànyǐngyuàn|rạp chiếu phim
verb|看|kàn|xem, nhìn, đọc
life|电影|diànyǐng|phim, điện ảnh
func|事|shì|việc, sự việc
so|半|bàn|một nửa, rưỡi
time|晚上|wǎnshang|buổi tối
verb|在|zài|ở, tại
thing|家里|jiā li|trong nhà
place|里|lǐ|trong, bên trong
place|医院|yīyuàn|bệnh viện
place|店|diàn|cửa hàng, cửa hiệu
time|分钟|fēnzhōng|phút (khoảng thời gian)
time|后|hòu|sau, sau đó
`],
['8/11', `
thing|房间|fángjiān|căn phòng
place|外|wài|bên ngoài
so|只|zhī|con (chim, chó, hổ...)
func|小|xiǎo|nhỏ, bé
thing|猫|māo|mèo
func|没|méi|không, chưa
func|还|hái|vẫn
place|下|xià|dưới, bên dưới|桌子下: dưới bàn
verb|看见|kànjiàn|nhìn thấy, trông thấy
thing|桌子|zhuōzi|cái bàn
func|漂亮|piàoliang|đẹp, xinh đẹp
place|学校|xuéxiào|trường học
place|书店|shūdiàn|hiệu sách, nhà sách
place|前|qián|phía trước|10点前: trước 10 giờ
verb|能|néng|có thể|能 / 不能 + động từ
verb|到|dào|đến
food|午饭|wǔfàn|bữa trưa
food|饭|fàn|cơm
func|大|dà|lớn, to
health|病人|bìngrén|bệnh nhân
func|多|duō|nhiều
health|医生|yīshēng|bác sĩ
`],
['10/11', `
place|前边|qiánbian|phía trước
place|边|bian|phía, bên
so|家|jiā|cái, tiệm (lượng từ cho cửa hàng)
func|那个|nàge|đó, cái đó
place|外边|wàibian|bên ngoài
thing|椅子|yǐzi|ghế
place|上|shàng|trên
so|本|běn|quyển, cuốn (lượng từ)
school|书|shū|sách
func|那|nà|kia, đó
so|第|dì|thứ (số thứ tự)|第 + số + lượng từ + danh từ
school|学习|xuéxí|học, học tập
verb|做|zuò|làm
time|白天|báitiān|ban ngày
school|读书|dú shū|đọc sách, học
func|和|hé|và, với, cùng
nguoi|朋友|péngyou|bạn, bạn bè
life|唱|chàng|hát
life|歌|gē|bài hát
life|好听|hǎotīng|hay, nghe hay
life|电视|diànshì|ti vi, vô tuyến
thing|狗|gǒu|chó
life|玩|wán|chơi|出去玩: ra ngoài chơi
`],
['12/11', `
thing|杯子|bēizi|cốc, ly
so|杯|bēi|cốc (lượng từ)
shop|售货员|shòuhuòyuán|nhân viên bán hàng
place|这边|zhèbian|bên này, phía này
shop|钱|qián|tiền
so|这些|zhèxiē|những cái này|这些 + danh từ
so|块|kuài|đồng (đơn vị tiền, văn nói)
so|那些|nàxiē|những cái kia
place|这儿|zhèr|ở đây, chỗ này|= 这里 zhèli. 那儿 = 那里
food|水果|shuǐguǒ|hoa quả, trái cây
func|少|shǎo|ít
so|斤|jīn|nửa cân (0,5 kg)|公斤 gōngjīn: cân (kg)
food|苹果|píngguǒ|quả táo
shop|便宜|piányi|rẻ
shop|商店|shāngdiàn|cửa hàng
shop|衣服|yīfu|quần áo
so|件|jiàn|chiếc, cái (lượng từ cho quần áo)
so|元|yuán|đồng (NDT, văn viết)
so|角|jiǎo|hào (văn viết), văn nói: 毛 máo
so|分|fēn|xu
shop|人民币|rénmínbì|nhân dân tệ (RMB)
func|怎么样|zěnmeyàng|thế nào, như thế nào|Hỏi ý kiến / tình hình
shop|贵|guì|đắt
shop|穿|chuān|mặc
nguoi|女|nǚ|nữ, con gái
nguoi|男|nán|nam, con trai
`],
['15/11', `
time|时候|shíhou|lúc, khi|什么时候: khi nào
place|饭店|fàndiàn|nhà hàng, khách sạn
verb|知道|zhīdào|biết
func|正在|zhèngzài|đang (làm gì)
verb|找|zhǎo|tìm, tìm kiếm
travel|开车|kāi chē|lái xe (ô tô)
travel|车|chē|xe|一车两车
school|读|dú|đọc, học
school|大学|dàxué|đại học
school|大学生|dàxuéshēng|sinh viên
school|学|xué|học
health|医|yī|y, y học
life|起床|qǐ chuáng|thức dậy
life|睡觉|shuìjiào|ngủ
life|睡|shuì|ngủ
place|那里|nàli|ở đó, chỗ đó
place|哪里|nǎli|đâu, chỗ nào
time|昨天|zuótiān|hôm qua
verb|问|wèn|hỏi
func|对|duì|đối với|A 对 B + động từ / tính từ
verb|说|shuō|nói
verb|要|yào|cần, muốn, phải
nguoi|小朋友|xiǎopéngyou|bạn nhỏ
`],
['17/11', `
health|天气|tiānqì|thời tiết
place|这里|zhèli|ở đây, chỗ này
health|天|tiān|trời, thời tiết
health|下雨|xià yǔ|mưa, trời mưa|下大雨: mưa to, 下小雨: mưa nhỏ
func|了|le|(trợ từ) thay đổi trạng thái
health|雨|yǔ|mưa
func|有点儿|yǒudiǎnr|hơi, hơi hơi|有点儿 + tính từ
verb|觉得|juéde|cảm thấy
health|冷|lěng|lạnh
health|雪|xuě|tuyết|下雪: tuyết rơi
verb|来|lái|đến
school|公司|gōngsī|công ty
health|生病|shēngbìng|bị ốm, bị bệnh
health|看病|kàn bìng|khám bệnh
health|病|bìng|ốm, bệnh
so|一点儿|yìdiǎnr|một chút, một ít|Động từ / tính từ + 一点儿
health|药|yào|thuốc
time|天|tiān|ngày
verb|回|huí|về, quay về
func|再|zài|sau đó mới; lại|再 + động từ
health|热|rè|nóng
food|水|shuǐ|nước
`],
['19/11', `
func|可以|kěyǐ|có thể, được (cho phép)|Phủ định: 不能 / 不可以
func|再|zài|lại, thêm lần nữa|再 + động từ
school|问题|wèntí|câu hỏi, vấn đề
shop|卖|mài|bán
life|打电话|dǎ diànhuà|gọi điện thoại|给 + ai đó + 打电话
so|一下|yíxià|một chút, thử|Động từ + 一下
`],
['Gọi món', `
food|服务员|fúwùyuán|nhân viên phục vụ
chao|女士|nǚshì|bà, cô, quý bà, quý cô
verb|给|gěi|cho, đưa cho|A 给 B + cái gì đó
so|杯|bēi|ly, cốc, tách (lượng từ)
verb|要|yào|cần, muốn
food|早饭|zǎofàn|bữa sáng
func|这个|zhège|cái này|这个 + danh từ
food|面包|miànbāo|bánh mì
food|鸡蛋|jīdàn|trứng gà
chao|先生|xiānsheng|anh, ông, ngài
so|一半|yíbàn|một nửa
food|茶|chá|trà, chè
`],
['27/11', `
travel|上车|shàng chē|lên xe|上: lên (xe, tàu)
travel|火车|huǒchē|tàu hỏa, xe lửa
time|中午|zhōngwǔ|buổi trưa
verb|开|kāi|lái, chạy, khởi hành
func|有些|yǒuxiē|có một số, có một vài|有些 + danh từ
func|有的|yǒude|có người, có cái
func|了|le|chỉ sự hoàn thành|Động từ + 了
school|写|xiě|viết
func|都|dōu|đều|都是: đều là
verb|听见|tīngjiàn|nghe thấy
func|不要|búyào|đừng, không được|不要 + động từ
verb|说话|shuō huà|nói chuyện
verb|听|tīng|nghe
func|哪些|nǎxiē|những ... nào|哪些 + danh từ
school|字|zì|chữ
school|汉语|Hànyǔ|tiếng Hán
time|明年|míngnián|sang năm, năm tới
verb|上|shàng|lên; bắt đầu
school|中学|zhōngxué|trường trung học (cấp 2)
school|小学|xiǎoxué|trường tiểu học (cấp 1)
school|上学|shàng xué|đi học
nguoi|他们|tāmen|họ, các anh ấy
nguoi|她们|tāmen|họ, các chị ấy
nguoi|它们|tāmen|chúng (đồ vật, con vật)
time|晚|wǎn|muộn, trễ
`],
['29/11', `
time|去年|qùnián|năm ngoái
nguoi|男朋友|nánpéngyou|bạn trai, người yêu
so|几|jǐ|vài, mấy|几 + lượng từ + danh từ
time|年|nián|năm
life|好玩儿|hǎowánr|vui, thú vị
place|西安|Xī'ān|Tây An
place|北京|Běijīng|Bắc Kinh
travel|飞机|fēijī|máy bay
`],
['3/12 (HSK2)', `
func|就|jiù|chính là, thì
verb|给|gěi|cho|A 给 B + động từ + tân ngữ
verb|让|ràng|bảo, để, cho phép, nhờ|A 让 B + động từ
travel|接|jiē|đón
so|次|cì|lần
travel|旅游|lǚyóu|du lịch
verb|帮忙|bāngmáng|giúp đỡ|帮 + ai đó + 的忙
chao|不好意思|bù hǎoyìsi|xin lỗi, ngại quá
func|已经|yǐjīng|đã|Chủ ngữ + 已经 + vị ngữ + 了
func|那|nà|vậy thì, thế thì
chao|介绍|jièshào|giới thiệu
func|有时|yǒushí|có lúc, có khi
school|懂|dǒng|hiểu
school|意思|yìsi|ý, ý nghĩa
food|北京烤鸭|Běijīng kǎoyā|vịt quay Bắc Kinh
`],
['Sau 3/12', `
verb|要|yào|cần, mất (thời gian)
time|小时|xiǎoshí|tiếng đồng hồ, giờ
time|时间|shíjiān|thời gian
travel|机场|jīchǎng|sân bay|国际机场 guójì jīchǎng: sân bay quốc tế
travel|接|jiē|đón, tiếp đón
verb|住|zhù|ở|住(在) + địa điểm; 住 + thời gian
time|早|zǎo|sớm|Trái nghĩa: 晚 (muộn)
func|那|nà|vậy thì, thế thì
`],
['6/12', `
travel|公交车|gōngjiāochē|xe buýt
func|但|dàn|nhưng, nhưng mà
travel|车站|chēzhàn|bến xe
func|远|yuǎn|xa
travel|打车|dǎ chē|bắt taxi, gọi xe
func|还是|háishi|vẫn; tốt hơn là|还是...吧
school|北京大学|Běijīng Dàxué|Đại học Bắc Kinh
func|啊|a|(trợ từ ngữ khí)
so|万|wàn|vạn, mười nghìn
so|名|míng|người (lượng từ), thứ hạng
life|网上|wǎngshang|trên mạng
place|外国|wàiguó|nước ngoài
so|间|jiān|gian, căn (lượng từ)
school|教室|jiàoshì|phòng học
travel|票|piào|vé|Danh từ / động từ + 票
func|别|bié|đừng
verb|过来|guòlái|đến đây
`],
['8/12', `
verb|回来|huílái|quay về, quay lại
func|这么|zhème|như vậy|这么 + tính từ
func|完|wán|xong|Động từ + 完; 没 + động từ + 完
verb|出去|chūqù|đi ra, đi khỏi
verb|洗|xǐ|rửa, giặt
func|自己|zìjǐ|tự, tự mình, bản thân|你/我(们) + 自己
verb|拿|ná|cầm, nắm, lấy
func|为什么|wèi shénme|tại sao, vì sao
func|不错|búcuò|không tồi, hay
verb|送|sòng|đưa, tiễn, tặng|送给 + ai đó + cái gì đó
verb|回去|huíqù|quay về, đi về
func|每|měi|mỗi, hàng|每 + lượng từ + (danh từ): 每天
func|累|lèi|mệt
`],
['10/12', `
func|过|guo|đã từng|Động từ + 过
shop|商场|shāngchǎng|trung tâm thương mại
verb|进去|jìnqù|đi vào
shop|裤子|kùzi|quần
shop|白色|báisè|màu trắng
func|因为|yīnwèi|bởi vì, vì
shop|试|shì|thử
shop|红色|hóngsè|màu đỏ
func|所以|suǒyǐ|cho nên, nên
school|书包|shūbāo|cặp sách
verb|过去|guòqù|sang, đi sang
shop|绿色|lǜsè|màu xanh lá
shop|黑色|hēisè|màu đen
func|更|gèng|càng, hơn|更 + tính từ / động từ tâm lý
shop|颜色|yánsè|màu sắc
`],
['13/12', `
func|快|kuài|mau, nhanh|快 + động từ (giục ai đó)
verb|下来|xiàlái|xuống đây
verb|上来|shànglái|lên đây
verb|上去|shàngqù|lên đó, đi lên
place|下面|xiàmiàn|phía dưới
place|面|miàn|phía, mặt
verb|等|děng|đợi, chờ
time|一会儿|yíhuìr|một lát
verb|下去|xiàqù|xuống đó, đi xuống
verb|进来|jìnlái|đi vào đây
nguoi|爷爷|yéye|ông nội
nguoi|奶奶|nǎinai|bà nội
thing|礼物|lǐwù|quà, quà tặng
verb|准备|zhǔnbèi|chuẩn bị
func|跟|gēn|với, và|A 跟 B (一起) + động từ
verb|走|zǒu|đi bộ, đi
place|酒店|jiǔdiàn|khách sạn
`],
];

// Ngữ pháp: ex = [câu tách từ bằng dấu cách, pinyin, nghĩa]
const GRAMMAR = [
{id:'yi', d:'27/10', t:'Biến điệu của 一 (yī)', f:'yī → yì (trước thanh 1, 2, 3) · yí (trước thanh 4)',
 p:['Đứng trước âm tiết thanh 1, 2, 3 thì 一 đọc thành thanh 4: yì zhāng, yì tiáo, yì zhǒng.','Đứng trước âm tiết thanh 4 thì đọc thành thanh 2: yí dìng, yí kuài.','Khi làm số đếm thì giữ nguyên yī.'],
 ex:[['一 张','yì zhāng','một tấm'],['一 块','yí kuài','một đồng']]},
{id:'bu', d:'25/10', t:'Biến điệu của 不 (bù) và quy tắc viết tắt', f:'不 (bù) + thanh 4 → bú',
 p:['Nếu 不 đứng trước từ mang thanh 4 thì bù → bú.','Viết tắt vận mẫu: x + iou → xiu; d + uei → dui; ch + uen → chun.','Hai âm thanh 3 đứng cạnh nhau: âm đầu đọc thành thanh 2 (nǐ hǎo đọc là ní hǎo).'],
 ex:[['我 不 是','wǒ bú shì','tôi không phải là'],['不 客气','bú kèqi','đừng khách sáo']]},
{id:'de', d:'27/10', t:'Trợ từ 的 – quan hệ sở hữu', f:'Định ngữ + 的 + Trung tâm ngữ',
 p:['的 biểu thị quan hệ sở hữu, nghĩa là "của".'],
 ex:[['我 的 老师','wǒ de lǎoshī','thầy giáo của tôi']]},
{id:'na', d:'27/10', t:'Câu hỏi với 哪 và lượng từ 个', f:'哪 + lượng từ + danh từ',
 p:['哪 (nǎ) nghĩa là "nào", đi kèm lượng từ.'],
 ex:[['你 是 哪 国 人 ？','Nǐ shì nǎ guó rén?','Bạn là người nước nào?'],['你 叫 什么 名字 ？','Nǐ jiào shénme míngzi?','Bạn tên là gì?']]},
{id:'tai', d:'27/10', t:'太...了 và 不太', f:'太 + tính từ + 了 · 不太 + tính từ',
 p:['太...了 biểu thị cảm xúc chủ quan ở mức độ cao: "... quá".','不太 + tính từ: "không ... lắm".'],
 ex:[['太 好 了 ！','Tài hǎo le!','Tốt quá rồi!'],['我 不 太 忙','Wǒ bú tài máng','Tôi không bận lắm']]},
{id:'liang', d:'29/10', t:'Số đếm, lượng từ, 两 và 几', f:'Số + lượng từ + danh từ',
 p:['Muốn biểu thị số lượng của danh từ: số + lượng từ + danh từ.','Số 2 khi chỉ số lượng thì dùng 两 (liǎng): 两个人.','几 + lượng từ + danh từ: hỏi "mấy" (số ít), 多少 hỏi "bao nhiêu".'],
 ex:[['我 家 有 两 口 人','Wǒ jiā yǒu liǎng kǒu rén','Nhà tôi có hai người'],['你 家 有 几 口 人 ？','Nǐ jiā yǒu jǐ kǒu rén?','Nhà bạn có mấy người?']]},
{id:'date', d:'1/11', t:'Nói ngày tháng, thứ', f:'Năm → Tháng → Ngày → Thứ',
 p:['Biểu thị thời gian theo thứ tự từ lớn đến bé: năm – tháng – ngày – thứ.','号 dùng trong văn nói, 日 dùng trong văn bản.','星期 + số (1–6) là thứ hai đến thứ bảy.','几月: tháng mấy. 几个月: mấy tháng.'],
 ex:[['今天 八 月 一 号','Jīntiān bā yuè yī hào','Hôm nay là mùng 1 tháng 8'],['明天 星期 三','Míngtiān xīngqīsān','Ngày mai là thứ tư']]},
{id:'zenme', d:'3/11', t:'怎么 + động từ', f:'怎么 + động từ',
 p:['Đại từ nghi vấn 怎么 đặt trước động từ để hỏi về phương thức tiến hành hành động.'],
 ex:[['我们 怎么 去 ？','Wǒmen zěnme qù?','Chúng ta đi bằng gì?']]},
{id:'time', d:'5/11', t:'Cách nói giờ', f:'Số + 点 + số + 分',
 p:['Từ chỉ thời gian đứng đầu câu hoặc sau chủ ngữ.','点 (giờ), 分 (phút), 半 (rưỡi).'],
 ex:[['现在 几 点 ？','Xiànzài jǐ diǎn?','Bây giờ mấy giờ?'],['星期六 早上 你 做 什么 ？','Xīngqīliù zǎoshang nǐ zuò shénme?','Sáng thứ bảy bạn làm gì?']]},
{id:'nebo', d:'5/11', t:'Trợ từ 吧 và 呢', f:'...吧 (gợi ý) · ...呢 (nhấn mạnh, hỏi lại)',
 p:['吧 dùng cuối câu đưa ra đề nghị, gợi ý, thương lượng hoặc yêu cầu: "nhé".','呢 đặt cuối câu để nhấn mạnh hoặc duy trì ngữ khí trong câu trần thuật và câu hỏi.'],
 ex:[['我们 去 看 电影 吧','Wǒmen qù kàn diànyǐng ba','Chúng mình đi xem phim nhé'],['你 呢 ？','Nǐ ne?','Còn bạn thì sao?']]},
{id:'zai', d:'5/11', t:'在 + địa điểm + hành động', f:'Chủ ngữ + 在 + địa điểm + động từ',
 p:['Muốn nói làm gì ở đâu: 在 + địa điểm + hành động.','Thứ tự: thời gian + địa điểm + hành động.'],
 ex:[['我 在 家 吃饭','Wǒ zài jiā chīfàn','Tôi ăn cơm ở nhà'],['桌子 下 有 一 只 猫','Zhuōzi xià yǒu yì zhī māo','Dưới bàn có một con mèo']]},
{id:'cunzai', d:'10/11', t:'Câu tồn hiện với 有 và 是', f:'Vị trí + 有 / 是 + người / vật',
 p:['Biểu thị sự tồn tại của người hoặc vật ở một nơi.','Khi có 有 thì thường thêm số lượng từ vào trước tân ngữ.','Khi dùng 是 thì biết rõ đó là ai / cái gì.'],
 ex:[['超市 前边 是 书店','Chāoshì qiánbian shì shūdiàn','Phía trước siêu thị là hiệu sách'],['椅子 上 有 一 本 书','Yǐzi shàng yǒu yì běn shū','Trên ghế có một quyển sách']]},
{id:'neng', d:'8/11', t:'能 / 会 / 可以', f:'能 / 会 / 可以 + động từ',
 p:['能: có thể (có khả năng). Phủ định 不能.','会: biết làm (do học được). Phủ định 不会.','可以: được phép, có thể. Phủ định thường là 不能 / 不可以.'],
 ex:[['我 会 做饭','Wǒ huì zuòfàn','Tôi biết nấu cơm'],['你 明天 能 来 吗 ？','Nǐ míngtiān néng lái ma?','Ngày mai bạn đến được không?']]},
{id:'money', d:'12/11', t:'Đơn vị tiền Trung Quốc (人民币)', f:'Văn viết: 元 角 分 · Khẩu ngữ: 块 毛 分',
 p:['Đơn vị tiền tệ của Trung Quốc gọi là nhân dân tệ (RMB).','Xếp từ lớn đến nhỏ: 元/块 → 角/毛 → 分.'],
 ex:[['苹果 五 块 钱 一 斤','Píngguǒ wǔ kuài qián yì jīn','Táo 5 tệ nửa cân'],['这 件 衣服 多少 钱 ？','Zhè jiàn yīfu duōshao qián?','Bộ quần áo này bao nhiêu tiền?']]},
{id:'zmy', d:'12/11', t:'怎么样 – hỏi ý kiến', f:'... 怎么样？',
 p:['Đại từ nghi vấn 怎么样 dùng để hỏi ý kiến hoặc thăm hỏi tình hình.'],
 ex:[['今天 天气 怎么样 ？','Jīntiān tiānqì zěnmeyàng?','Thời tiết hôm nay thế nào?']]},
{id:'shihou', d:'15/11', t:'时候 – khi nào, lúc', f:'...的时候 · 什么时候',
 p:['Câu hỏi: 什么时候 (khi nào, lúc nào).','Câu khẳng định: ... 的时候 biểu thị một khoảng thời gian: "lúc / khi làm gì đó".'],
 ex:[['你 什么时候 去 北京 ？','Nǐ shénme shíhou qù Běijīng?','Khi nào bạn đi Bắc Kinh?'],['吃饭 的 时候 不要 说话','Chīfàn de shíhou búyào shuōhuà','Lúc ăn cơm đừng nói chuyện']]},
{id:'zhengzai', d:'15/11', t:'Hành động đang diễn ra', f:'在 / 正在 + động từ (+ 呢)',
 p:['在 + động từ: hành động đang xảy ra.','正在: nằm trong khoảng thời gian hành động đang xảy ra.'],
 ex:[['他 正在 看 书 呢','Tā zhèngzài kàn shū ne','Anh ấy đang đọc sách'],['弟弟 在 睡觉','Dìdi zài shuìjiào','Em trai đang ngủ']]},
{id:'zhengfan', d:'15/11', t:'Câu hỏi chính phản', f:'V + 不/没 + V',
 p:['Lặp lại động từ hoặc tính từ: X + 不 / 没 + X.','Dùng 不 hoặc 没 cho động từ; dùng 不 cho tính từ.'],
 ex:[['你 去 不 去 ？','Nǐ qù bu qù?','Bạn có đi không?'],['这个 菜 好吃 不 好吃 ？','Zhège cài hǎochī bu hǎochī?','Món này có ngon không?']]},
{id:'xiangyao', d:'15/11', t:'想 và 要', f:'想 / 要 + động từ',
 p:['想: mong muốn chủ quan, muốn (nhẹ nhàng).','要: cần, phải làm, muốn thực hiện do có một sự cần thiết.','要 đứng trước động từ biểu thị mong muốn / dự định làm việc gì đó (phải).'],
 ex:[['我 想 喝 茶','Wǒ xiǎng hē chá','Tôi muốn uống trà'],['我 要 去 上班','Wǒ yào qù shàngbān','Tôi phải đi làm']]},
{id:'feizhu', d:'17/11', t:'Câu phi chủ vị', f:'Từ / cụm từ (không tách chủ ngữ, vị ngữ)',
 p:['Là câu được cấu tạo bởi từ hoặc cụm từ, không phân ra chủ ngữ và vị ngữ.'],
 ex:[['下雨 了','Xiàyǔ le','Mưa rồi'],['太 冷 了','Tài lěng le','Lạnh quá']]},
{id:'le1', d:'17/11', t:'Trợ từ ngữ khí 了 – tình hình mới', f:'... + 了',
 p:['了 đặt cuối câu (hoặc chỗ ngắt quãng) để biểu thị sự thay đổi / xuất hiện tình hình mới.','Khi phủ định thì dùng phó từ 没 và lược bỏ 了 ở cuối câu.'],
 ex:[['我 生病 了','Wǒ shēngbìng le','Tôi bị ốm rồi'],['天气 冷 了','Tiānqì lěng le','Trời trở lạnh rồi']]},
{id:'yixia', d:'19/11', t:'Động từ + 一下 / Gọi điện thoại', f:'Động từ + 一下 · 给 + ai + 打电话',
 p:['一下 dùng sau động từ: làm một chút, thử, hành động diễn ra nhanh.','Cấu trúc "động từ + 一下" biểu thị hành động một lần / thử làm việc gì, diễn ra trong thời gian ngắn.','一下 đặt sau động từ còn thể hiện sự nhẹ nhàng, nhắc nhở, xin phép.','Gọi điện cho ai: 给 + ai đó + 打电话.'],
 ex:[['请 你 等 一下','Qǐng nǐ děng yíxià','Mời bạn đợi một chút'],['我 给 妈妈 打电话','Wǒ gěi māma dǎ diànhuà','Tôi gọi điện cho mẹ']]},
{id:'gei', d:'Gọi món', t:'Câu hai tân ngữ với 给', f:'A + 给 + B + cái gì đó',
 p:['Động từ + tân ngữ 1 (người) + tân ngữ 2 (vật).','Làm gì cho ai: A 给 B + làm gì đó.'],
 ex:[['请 给 我 一 杯 牛奶','Qǐng gěi wǒ yì bēi niúnǎi','Cho tôi một cốc sữa']]},
{id:'leV', d:'27/11', t:'Trợ từ động thái 了 – hoàn thành', f:'Động từ + 了 · Phủ định: 没 + động từ',
 p:['了 dùng sau động từ để biểu thị hành động đã xảy ra hoặc đã hoàn thành.','Khi phủ định dùng 没 và bỏ 了.'],
 ex:[['我 买 了 三 个 苹果','Wǒ mǎi le sān ge píngguǒ','Tôi đã mua ba quả táo'],['我 没 看见 他','Wǒ méi kànjiàn tā','Tôi không nhìn thấy anh ấy']]},
{id:'jiba', d:'3/12', t:'吧 trong câu nghi vấn suy đoán', f:'...吧？',
 p:['吧 đặt ở cuối câu nghi vấn để đặt ngữ khí suy đoán hoặc ước tính.'],
 ex:[['你 是 学生 吧 ？','Nǐ shì xuéshēng ba?','Bạn là học sinh đúng không?']]},
{id:'shide', d:'3/12', t:'Cấu trúc 是...的', f:'Chủ ngữ + 是 + thời gian / cách thức / nơi chốn + động từ + 的',
 p:['Nhấn mạnh thời gian, địa điểm, cách thức, người thực hiện, mục đích của hành động.','Trong câu khẳng định có thể lược bỏ 是; trong câu phủ định không được bỏ.'],
 ex:[['我 是 坐 飞机 来 的','Wǒ shì zuò fēijī lái de','Tôi đến bằng máy bay']]},
{id:'jianyu', d:'3/12', t:'Câu kiêm ngữ (请 / 让 / 叫)', f:'CN + 请/让/叫 + người (N) + cụm động từ',
 p:['Vị ngữ gồm 2 cụm động từ; tân ngữ của động từ thứ nhất là chủ ngữ của động từ thứ hai.'],
 ex:[['老师 让 我们 写 汉字','Lǎoshī ràng wǒmen xiě Hànzì','Thầy bảo chúng tôi viết chữ Hán'],['我 请 你 吃饭','Wǒ qǐng nǐ chīfàn','Tôi mời bạn ăn cơm']]},
{id:'denglap', d:'Sau 3/12', t:'Câu ghép đẳng lập với 还 / 也', f:'..., 还 / 也 ...',
 p:['Câu được tạo thành bởi hai hay nhiều vế có liên quan về logic và cân xứng nhau về cấu trúc.'],
 ex:[['他 会 说 汉语 ， 也 会 写 汉字','Tā huì shuō Hànyǔ, yě huì xiě Hànzì','Anh ấy biết nói tiếng Hán, cũng biết viết chữ Hán']]},
{id:'haishi', d:'6/12', t:'还是...吧 – lựa chọn tốt hơn', f:'还是 + cụm động từ / tính từ / sự vật + 吧',
 p:['Dùng để nói ra lựa chọn thiên về một hướng, có ý "làm vậy sẽ tốt hơn".'],
 ex:[['我们 还是 打车 吧','Wǒmen háishi dǎchē ba','Chúng ta bắt taxi thì hơn']]},
{id:'duo', d:'6/12', t:'多 chỉ số lẻ', f:'Số tròn chục + 多 + lượng từ · Số dưới 10 + lượng từ + 多',
 p:['多 dùng sau số từ hoặc số lượng từ để biểu thị số lẻ (hơn).','Số tròn chục (từ 10 trở lên): số + 多 + lượng từ + danh từ.','Số dưới 10: số + lượng từ + 多 + danh từ.'],
 ex:[['十 多 个 人','shí duō ge rén','hơn mười người'],['三 个 多 小时','sān ge duō xiǎoshí','hơn ba tiếng']]},
{id:'dinhngu', d:'6/12', t:'Cụm động từ làm định ngữ', f:'Cụm động từ / cụm chủ vị + 的 + danh từ',
 p:['Động từ, cụm động từ hoặc cụm chủ vị đứng trước danh từ để miêu tả đặc trưng / trạng thái của danh từ.'],
 ex:[['这 是 我 买 的 书','Zhè shì wǒ mǎi de shū','Đây là sách tôi mua']]},
{id:'bnkq', d:'8/12', t:'Bổ ngữ kết quả', f:'Động từ + BNKQ + tân ngữ',
 p:['Một số động từ / tính từ (完, 好...) đặt sau động từ để biểu thị kết quả.','Phủ định: thêm 没(有) trước động từ.','Câu hỏi có 3 loại: thêm "了吗" cuối câu; thêm "(了)没有" cuối câu; động từ + 没 + động từ.'],
 ex:[['菜 都 做 好 了','Cài dōu zuò hǎo le','Thức ăn đều nấu xong rồi'],['我 没 看 完','Wǒ méi kàn wán','Tôi chưa xem xong']]},
{id:'laplai', d:'8/12', t:'Lặp lại động từ', f:'A(一)A · ABAB · AAB',
 p:['Động từ lặp lại biểu thị thời gian ngắn, số lượng ít hoặc "làm thử", ngữ khí nhẹ nhàng, thường dùng trong khẩu ngữ.','Động từ đơn âm tiết: A(一)A.','Động từ song âm tiết: ABAB.','Từ ly hợp: AAB.'],
 ex:[['那 你 再 想一想','Nà nǐ zài xiǎng yi xiǎng','Vậy bạn nghĩ lại xem'],['我 想 休息 休息','Wǒ xiǎng xiūxi xiūxi','Tôi muốn nghỉ ngơi một chút'],['你 能 过来 帮帮忙 吗 ？','Nǐ néng guòlái bāngbang máng ma?','Bạn qua giúp một tay được không?']]},
{id:'aleA', d:'8/12', t:'Lặp lại động từ khi việc đã xảy ra', f:'A了A · AB了一下 · A了AB',
 p:['Động từ đơn âm tiết: A了A.','Động từ song âm tiết nói chung không lặp mà dùng "AB了一下".','Từ ly hợp: A了AB.'],
 ex:[['他 看了看 手机','Tā kàn le kàn shǒujī','Anh ấy xem điện thoại một chút']]},
{id:'guo', d:'10/12', t:'Trợ từ động thái 过 – đã từng', f:'CN + động từ + 过 + tân ngữ',
 p:['过 đứng sau động từ, diễn đạt hành động đã từng xảy ra trong quá khứ và không kéo dài tới hiện tại.','Phủ định: 没(有) + động từ + 过.','Câu hỏi: thêm 吗 cuối câu; thêm 没有 cuối câu; hoặc động từ + 没 + động từ + 过.'],
 ex:[['我 去过 北京','Wǒ qùguo Běijīng','Tôi đã từng đến Bắc Kinh'],['我 没 吃过 北京烤鸭','Wǒ méi chīguo Běijīng kǎoyā','Tôi chưa từng ăn vịt quay Bắc Kinh']]},
{id:'yinwei', d:'10/12', t:'因为..., 所以...', f:'因为 + nguyên nhân, 所以 + kết quả',
 p:['Câu ghép quan hệ nguyên nhân – kết quả. Có thể dùng thành cặp, cũng có thể lược bớt một từ.'],
 ex:[['因为 下雨 ， 所以 我 没 去','Yīnwèi xià yǔ, suǒyǐ wǒ méi qù','Vì trời mưa nên tôi không đi']]},
{id:'decum', d:'10/12', t:'Cụm từ chữ 的', f:'Danh / đại / động / tính từ + 的',
 p:['Trợ từ kết cấu 的 đứng sau danh, đại, động, tính từ tạo thành cụm chữ 的, tương đương một kết cấu danh từ.'],
 ex:[['这 件 红色 的 是 我 的','Zhè jiàn hóngsè de shì wǒ de','Cái màu đỏ này là của tôi']]},
{id:'xhdon', d:'13/12', t:'Bổ ngữ xu hướng đơn 来 / 去', f:'Động từ + 来 / 去',
 p:['来: hành động hướng về phía người nói.','去: hành động hướng ra xa người nói.'],
 ex:[['你 快 下来','Nǐ kuài xiàlái','Bạn mau xuống đây'],['我们 进去 吧','Wǒmen jìnqù ba','Chúng ta vào trong đi']]},
{id:'xhtan', d:'13/12', t:'Bổ ngữ xu hướng + tân ngữ', f:'Tân ngữ chỉ địa điểm: V + nơi chốn + 来/去',
 p:['Tân ngữ là danh từ chỉ địa điểm: bắt buộc đặt trước 来 / 去.','Tân ngữ là danh từ chỉ sự vật: đặt trước hoặc sau 来 / 去 đều được.'],
 ex:[['她 走 进 房间 去 了','Tā zǒu jìn fángjiān qù le','Cô ấy đi vào phòng rồi'],['他 上 楼 去 了','Tā shàng lóu qù le','Anh ấy lên lầu rồi']]},
{id:'gen', d:'13/12', t:'A 跟 B (一起) + động từ', f:'A + 跟 + B + (一起) + động từ',
 p:['跟 nghĩa là "với, và": A cùng với B làm gì.'],
 ex:[['我 跟 朋友 一起 去 旅游','Wǒ gēn péngyou yìqǐ qù lǚyóu','Tôi cùng bạn đi du lịch']]},
];

// Ngữ âm & chữ viết
const PINYIN = [
{t:'Cấu tạo âm tiết', p:'Âm tiết = Thanh mẫu (âm đầu) + Vận mẫu (vần) + Thanh điệu.',
 rows:[['i u a o e ü','Vận mẫu đơn: khẩu hình không đổi từ đầu đến cuối'],['yi · wu · yu','i, u, ü khi đứng một mình viết thành yi, wu, yu']]},
{t:'Thanh mẫu (bấm 🔊 để nghe)', p:'Cách đọc gần đúng ghi theo vở.', rows:[
 ['b','pua, không bật hơi','波'],['p','pua, bật hơi','坡'],['m','mua','摸'],['f','phua (âm môi–răng)','佛'],
 ['d','tưa','的'],['t','thưa','特'],['n','nưa','呢'],['l','lưa','了'],
 ['g','cưa','哥'],['k','kưa, bật hơi','科'],['h','khưa','喝'],
 ['j','ji (âm mặt lưỡi)','鸡'],['q','chi, bật hơi','七'],['x','xi','西'],
 ['z','đầu lưỡi trước','资'],['c','đầu lưỡi trước, bật hơi','疵'],['s','đầu lưỡi trước','思'],
 ['zh','đầu lưỡi sau (cong lưỡi)','知'],['ch','cong lưỡi, bật hơi','吃'],['sh','cong lưỡi','诗'],['r','cong lưỡi','日']]},
{t:'Vận mẫu', p:'j, q, x chỉ ghép với vần bắt đầu bằng i và ü; khi đó ü bỏ hai chấm: ju, qu, xu. Âm đầu lưỡi trước và sau không ghép với i / ü.', rows:[
 ['ai ao · ei · ou','Vần bắt đầu bằng a, e, o'],['er','Tự tạo thành âm tiết, không ghép với phụ âm'],
 ['ia ie iao iou(iu)','Đứng một mình viết: ya ye yao you'],['ua uo uai uei(ui)','Đứng một mình viết: wa wo wai wei'],
 ['uan uang uen(un) ueng','Viết: wan wang wen weng'],['ü üe üan ün','Viết: yu yue yuan yun'],
 ['-n','Âm mũi trước: an en in ...'],['-ng','Âm mũi sau: ang eng ing ong iang iong uang ueng']]},
{t:'Thanh điệu', p:'Hai thanh 3 đứng cạnh nhau thì thanh 3 đầu đọc thành thanh 2.', rows:[
 ['ā – thanh 1','Cao, đều','妈'],['á – thanh 2','Đi lên','麻'],['ǎ – thanh 3','Gần giống dấu hỏi','马'],['à – thanh 4','Đi xuống dứt khoát, như giật mình "á!"','骂'],['thanh nhẹ','Đọc nhẹ, ngắn, không đánh dấu','吗']]},
{t:'Cách ghi dấu thanh', p:'Đánh dấu theo thứ tự ưu tiên nguyên âm: a, o, e, i, u, ü.', rows:[
 ['mā bō gè','Vần một nguyên âm: đánh ngay trên nguyên âm đó'],['iù · uí','Khi i và u đi cùng nhau: đánh vào nguyên âm đứng sau (jiù, huí)']]},
{t:'8 nét cơ bản', p:'', rows:[
 ['一','Nét ngang (三)'],['丨','Nét sổ (十)'],['丿','Nét phẩy (八)'],['丶','Nét chấm (六)'],['㇏','Nét mác (八)'],['㇀','Nét hất (习)'],['𠃊','Nét gập (山)'],['亅','Nét móc (小)']]},
{t:'Quy tắc viết (bút thuận)', p:'', rows:[
 ['十','1. Ngang trước, sổ sau'],['八 天','2. Phẩy trước, mác sau'],['三','3. Trên trước, dưới sau'],['川','4. Trái trước, phải sau'],['风','5. Ngoài trước, trong sau'],['回','6. Vào trước, đóng sau'],['小','7. Giữa trước, hai bên sau'],['这','8. Nét bao quanh đáy viết sau cùng']]},
{t:'Nét ghép', p:'Tên nét theo vở, chữ bên trái là ví dụ có chứa nét đó.', rows:[
 ['口','Ngang gập'],['小','Sổ móc'],['狗','Cong móc'],['我','Nghiêng móc'],['心','Nằm móc'],['山','Sổ gập'],['么','Phẩy gập'],['长','Sổ hất'],['月','Ngang gập móc'],['又','Ngang phẩy'],['话','Ngang gập hất'],['儿','Sổ cong móc'],['四','Sổ cong'],['写','Ngang móc'],['女','Phẩy chấm'],['马','Sổ gập gập móc'],['九','Ngang gập cong móc'],['及','Ngang gập gập phẩy'],['专','Sổ gập phẩy'],['乃','Ngang gập gập gập móc'],['凸','Ngang gập gập'],['鼎','Sổ gập gập'],['朵','Ngang gập cong'],['飞','Ngang nghiêng móc']]},
{t:'Chữ Hán & bộ thủ', p:'Chữ đơn (độc thể): do một bộ kiện tạo thành (一 二 十 人). Chữ hợp thể có 5 loại: trái–phải, trên–dưới, bao quanh, đối xứng, chữ phẩm.', rows:[
 ['亻','Bộ nhân đứng (người)'],['女','Bộ nữ: nǚ'],['口','Bộ khẩu (miệng): kǒu'],['日','Bộ nhật (ngày, mặt trời): rì'],['火','Bộ hỏa: huǒ']]},
];

// Luyện nghe thanh điệu: 4 chữ ứng với thanh 1-4
const TONE_SETS = [
  ['ma','妈麻马骂'],['ba','八拔把爸'],['yi','一移椅易'],['shi','诗十使是'],['wu','屋无五物'],
  ['ji','鸡急几记'],['qi','七奇起气'],['hao','蒿毫好号'],['tang','汤糖躺烫'],['fei','飞肥匪费'],
  ['yan','烟言眼燕'],['qing','青情请庆'],['fu','夫福府父'],['tong','通同桶痛'],
].filter(([, s]) => [...s].length === 4);
