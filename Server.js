const express = require('express') 
// 1. express 기본 라우팅
const app = express()
// 2. express 객체 생성
const port = 9070 
// 3. 백엔드 기본 포트 설정

// 다른 시스템과 통신을 임시 허용(교차출저공유)
const cors = require('cors')
const bcrypt = require('bcrypt') // 비밀번호 해시 처리
// 4.특정 출처 주소에서 요청한 내용 허용해주기 위함
app.use(cors())
app.use(express.json());

// MYSQL DB정보 설정
const mysql = require('mysql')
const connection = mysql.createConnection({
  host:'localhost',
  user:'root',
  password:'',
  // port:'9070'
  database:'green'
})

// DB좁속시 에러가 나는 경우와 접속 성공시 메세지 띄우기
connection.connect((err)=>{
  if(err){
    console.log('연결실패 :'+ err)
    return
  }
  console.log('MYSQL 연결 성공')
})

app.listen(port,()=>{
  console.log('listening...')
})

app.get('/goods', (req, res)=>{
  connection.query('select * from goods order by g_code desc', (err, result)=>{
    if(err){
      console.log('쿼리문 오류 :', err)
      res.status(500).json({err:'db 쿼리 오류'})
      return
    }
    res.json(result)
  })
  // res.json('Excused from Backend')
})
app.get('/bookstore', (req, res)=>{
  connection.query('select * from book_store order by code desc', (err, result)=>{
    if(err){
      console.log('쿼리문 오류 :', err)
      res.status(500).json({err:'db 쿼리 오류'})
      return
    }
    res.json(result)
  })
  // res.json('Excused from Backend')
})
app.get('/fruits', (req, res)=>{
  connection.query('select * from fruits', (err, result)=>{
    if(err){
      console.log('쿼리문 오류 :', err)
      res.status(500).json({err:'db 쿼리 오류'})
      return
    }
    res.json(result)
  })
  // res.json('Excused from Backend')
})
app.get('/noodles', (req, res)=>{
  connection.query('select * from noodles', (err, result)=>{
    if(err){
      console.log('쿼리문 오류 :', err)
      res.status(500).json({err:'db 쿼리 오류'})
      return
    }
    res.json(result)
  })
  // res.json('Excused from Backend')
})
app.delete('/goods/:id', (req, res)=>{
  const g_code= req.params.id; //파라미터값 저장하기
  connection.query('delete from goods where g_code=?', [g_code],
    (err, result)=>{
      if(err){
        console.log('삭제오류:',err)
        res.status(500).json({error : '상품 삭제 실패'})
        return
      }
      res.json({success:true})
    }
  )
})

app.delete('/bookstore/:id', (req, res)=>{
  const bookCode = req.params.id;
  connection.query('delete from book_store where CODE=?', [bookCode],
    (err, results)=>{
      if(err){
        console.log('북스토어 삭제 에러 :', err)
        res.status(500).json({error : ' 북스토어 상품 삭제 실패'})
        return
      }
      res.json({success:true})
    }
  )
})

app.get('/bookstore/update/:code', (req, res)=>{
  // 코드값 저장
  const code = req.params.code
  // 쿼리문을 실행하여 해당 데이터 조회
  connection.query(
    'select * from book_store where CODE=?',[code],(err, results)=>{
      if(err){
        console.log('조회오류', err)
        res.status(500).json({error: '데이터 조회실패'})
      }
      if(results.length==0){
        res.status(400).json({error: '해당 자료가 존재하지 않습니다.'})
        return
      }
      res.json(results[0])
    }
  )
})

app.put('/bookstore/update/:CODE', (req, res)=>{
  const code = req.params.code
  const {NAME, AREA1, AREA2, AREA3, BOOKCNT, OWNER_NM, TEL_NUM} = req.body
  if(!NAME||!AREA1||!AREA2||!AREA3||!BOOKCNT||!OWNER_NM||!TEL_NUM){
    return res.status(400).json({error:'필수 입력항목이 누락되었습니다. 다시 확인해주세요'})
  }
  connection.query('update book_store Set NAME=?, AREA1=?, AREA2=?, AREA3=?, BOOKCNT=?, OWNER_NM=?, TEL_NUM=?', [NAME,AREA1,AREA2,AREA3,BOOKCNT,OWNER_NM,TEL_NUM], (err, results)=>{
      if(err){
        console.log('수정오류',err)
        res.status(500),json({error : '상품 수정 실패'})
        return
      }
      res.json({success:true})
  })
})

app.delete('/fruits/:num', (req, res)=>{
  const fruitId = req.params.num
  connection.query(`delete from fruits where num=?`, [fruitId], (err, result)=>{
    if(err){
      console.log('fruits 테이블에서 데이터 삭제 실패')
      res.status(500).json({error : '삭제 실패'})
      return
    }
    res.json({success:'성공하셧습니다'})
  })
})
// goods상품 등록하기
app.post('/goods', (req, res)=>{
  const {g_code, g_name, g_cost} = req.body;
  // 데이터 유효성 검사
  if(!g_code||!g_name||!g_cost){
    return res.status(400).json({error:'필수 항목이 누락되었습니다. 다시 입력해주세요'})
  }
  connection.query('insert into goods (g_code, g_name, g_cost) values (?,?,?)', [g_code, g_name, g_cost], (err,results)=>{
    if(err){
      console.log('db입력 실패 :', err)
      res.status(500).json({error:'상품 등록 실패'})
      return
    }
    res.json({success:true, insertId:results.insertId})
  })
})

app.get('/fruits/update/:num', (req, res)=>{
  const id = req.params.num
  connection.query('select * from fruits where num=?', [id] , (err, results)=>{
    if(err){
      console.log(err, '헬프')
      res.status(500).json({error:'불러오기를 실패했습니다.'})
      return
    }
    res.json(results[0])
  })
})
app.put('/fruits/update/:num', (req, res)=>{
  const id = req.params.num
  const {name,price,color,country,reg_date} = req.body
  if(!name||!price||!color||!country||!reg_date){
    console.log('필수항목이 입력 안됬습니다')
  }
  connection.query('update fruits set name=?,price=?,color=?,country=?,reg_date=? where num=?',
    [name, price, color, country, reg_date, id],
    (err, results)=>{
      if(err){
        console.log(err, '실패실패 다시 시도하세요')
        res.status(500).json({error :'무언가가 문제 생겼습니다.'})
        return
      }
      res.json({success:true})     
    }
  )
})

app.post('/register2', async(req, res)=>{
  const {username, password, tel, email} = req.body
  const hash = await bcrypt.hash(password, 10)

  connection.query('insert into users (username, password, tel, email) values (?,?,?,?)', [username, hash, tel, email], (err)=>{
      if(err){
        if(err.code =='ER_DUP_ENTRY'){
          return res.status(400).json({error:'이미 존재하는 아이디입니다.'})
        }
        return res.status(500).json({error:'회원가입 실패'})
      }
      res.json({success:true})
    }
    )
})
app.get('/users', (req, res)=>{
  connection.query('select * from users', (err, result)=>{
    if(err){
      console.log(err,'불러오기 실패')
      res.status(500).json({error:'불러오기실패'})
    }
    res.json(result)
  })
})
app.post('/login2', async(req, res)=>{
  const {username, password} = req.body
  console.log(username);
  connection.query('select * from users where username=?', 
    [username],
    async(err, results)=>{
      if(err||results.length===0){
        return res.status(401).json({error : '아이디 또는 비밀번호가 틀렸습니다.'})
      }
      const user = results[0]
      const isMatch = await bcrypt.compare(password, user.password)

      if(!isMatch){
        return res.status(401).json({error:'아이디 또는 비밀번호가 틀렸데요'})
      }
      const token = JsonWebTokenError.sign({id:user, username:user.username}, 
        SECRET_KEY, 
        {expires:'1h'})
    }
  )
})

// insert into question (name, phone, email, content) values 
// ('홍','010-0100-1001','dkdkk@dkdkk.com','과연 한번에 성공할수 있을까?');
app.post('/api/question', (req, res)=>{
  const {name, phone, email, content} = req.body
  if(!name||!phone||!email||!content){
    return res.status(400).json({error:'필수항목이 누락되었습니다.'})
  }
  connection.query('insert into question (name, phone, email, content) values (?,?,?,?)', [name, phone, email, content], 
    (err, results)=>{
      if(err){
        console.log('db입력오류',err)
        res.status(500).json({error:'문의사항 글 등록 실패'})
        return
      }
      res.send('문의사항 등록완료')
    }
)})
app.get('/api/questions', (req, res)=>{
  connection.query('select * from question order by id desc', (err, result)=>{
    if(err){
      console.error('쿼리문 오류',err)
      res.status(500).json({error:'뭐가 이상하다 확인해줘'})
      return
    }
    res.json(result)
  })
})
